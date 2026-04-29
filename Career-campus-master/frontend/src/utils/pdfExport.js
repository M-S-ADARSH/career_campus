import jsPDF from 'jspdf';

export const exportToPDF = (data, filename = 'Career-Report.pdf') => {
    if (!data) return;

    const doc = new jsPDF();
    const { match_score, summary, missing_skills, matching_skills, actionable_tip } = data;

    // Page Config
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    let yPos = 20;

    // --- Helper Functions ---

    // Check if we need to add a new page based on required height
    const checkPageBreak = (heightNeeded) => {
        if (yPos + heightNeeded > pageHeight - margin) {
            doc.addPage();
            yPos = 20;
            return true;
        }
        return false;
    };

    // Add text that wraps automatically and handles page breaks
    const addWrappedText = (text, fontSize = 11, fontType = "normal", color = [0, 0, 0], indent = margin) => {
        doc.setFontSize(fontSize);
        doc.setFont("helvetica", fontType);
        doc.setTextColor(color[0], color[1], color[2]);

        // Split text into lines that fit contentWidth
        const lines = doc.splitTextToSize(text, contentWidth - (indent - margin));
        const lineHeight = fontSize * 0.45; // adjustment for line height in mm

        lines.forEach(line => {
            checkPageBreak(lineHeight + 2); // Check space for this line
            doc.text(line, indent, yPos);
            yPos += lineHeight + 2;
        });
        yPos += 3; // Extra small spacing after block
    };

    // Add a section header
    const addHeader = (text, color = [0, 0, 0]) => {
        const height = 10;
        checkPageBreak(height + 15); // Ensure header + some content fits
        yPos += 5;
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(text, margin, yPos);
        yPos += height;
    };

    // --- Document Generation ---

    // 1. Main Title
    doc.setFontSize(22);
    doc.setTextColor(41, 37, 36); // Slate 800
    doc.setFont("helvetica", "bold");
    const title = "Career Campus Analysis Report";
    const titleWidth = doc.getStringUnitWidth(title) * 22 / doc.internal.scaleFactor;
    doc.text(title, (pageWidth - titleWidth) / 2, yPos);
    yPos += 15;

    // Horizontal Line
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 15;

    // 2. Score Section
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(41, 37, 36);
    doc.text(`Match Score: ${match_score}/100`, margin, yPos);

    let verdict = "Fair Match";
    if (match_score >= 80) verdict = "Strong Match";
    else if (match_score >= 60) verdict = "Good Match";

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text(`Verdict: ${verdict}`, margin, yPos + 7);
    yPos += 20;

    // 3. Executive Summary
    addHeader("Executive Summary", [0, 0, 0]);
    addWrappedText(summary, 11, "normal", [55, 65, 81]); // Slate 700
    yPos += 5;

    // 4. Strategic Insight (Boxed)
    const tipTitle = " Strategic Insight";
    // Prepare tip text lines
    doc.setFontSize(11); // Set font size for calculation
    const tipLines = doc.splitTextToSize(actionable_tip, contentWidth - 10);
    const boxHeight = 15 + (tipLines.length * 6) + 5;

    // Check if box fits, else break page
    checkPageBreak(boxHeight + 10);

    // Draw Box Background
    doc.setFillColor(245, 243, 255); // purple-50
    doc.setDrawColor(139, 92, 246); // purple-500
    doc.rect(margin - 2, yPos, contentWidth + 4, boxHeight, 'FD');

    // Box Title
    doc.setTextColor(88, 28, 135); // purple-900
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(tipTitle, margin + 2, yPos + 10);

    // Box Text
    doc.setFont("helvetica", "italic");
    doc.setFontSize(11);
    let tipY = yPos + 20;
    tipLines.forEach(line => {
        doc.text(line, margin + 2, tipY);
        tipY += 6;
    });

    yPos += boxHeight + 10;

    // 5. Missing Skills
    addHeader("Missing Skills (Gap Analysis)", [185, 28, 28]); // Red
    if (missing_skills && missing_skills.length > 0) {
        missing_skills.forEach(skill => {
            const bulletText = `• ${skill}`;
            // Use wrap for bullet items too
            addWrappedText(bulletText, 11, "normal", [0, 0, 0], margin + 2);
        });
    } else {
        addWrappedText("No significant gaps found.", 11, "italic", [100, 100, 100]);
    }
    yPos += 5;

    // 6. Matching Skills (2 Columns)
    addHeader("Matching Skills", [21, 128, 61]); // Green

    if (matching_skills && matching_skills.length > 0) {
        const colWidth = contentWidth / 2;
        let startY = yPos;
        let currentY = startY;
        let leftCol = true;

        matching_skills.forEach(skill => {
            // Check page break for column
            if (currentY > pageHeight - margin - 10) {
                if (leftCol) {
                    leftCol = false;
                    currentY = startY;
                } else {
                    doc.addPage();
                    yPos = 20;
                    startY = yPos;
                    currentY = startY;
                    leftCol = true;
                    // Re-draw header if page break mid-list? Optional, simplified here.
                }
            }

            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "normal");
            doc.text(`• ${skill}`, margin + (leftCol ? 0 : colWidth), currentY);
            currentY += 7;
        });

        // Restore yPos to below the columns
        yPos = Math.max(yPos, currentY) + 10;
    }

    // Footer (Timestamp)
    const date = new Date().toLocaleDateString();
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    // If near bottom, break page
    if (yPos > pageHeight - 15) {
        doc.addPage();
        yPos = pageHeight - 15;
    } else {
        yPos = pageHeight - 15;
    }
    doc.text(`Generated by Career Campus on ${date}`, margin, yPos);

    doc.save(filename);
    return true;
};

export const exportInterviewToPDF = (questionsData, filename = 'Mock-Interview-Questions.pdf') => {
    if (!questionsData) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    // ---- Helper for Page Breaks ----
    const checkPageBreak = (heightNeeded) => {
        if (yPos + heightNeeded > 275) { // A4 height is ~297mm
            doc.addPage();
            yPos = 20;
            return true;
        }
        return false;
    };

    // --- Main Header ---
    doc.setFontSize(22);
    doc.setTextColor(41, 37, 36);
    doc.setFont("helvetica", "bold");
    doc.text("Mock Interview Questions", margin, yPos);
    yPos += 10;

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    const date = new Date().toLocaleDateString();
    doc.text(`Generated on ${date}`, margin, yPos);

    yPos += 15;
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 20;

    // --- Function to Render a Category ---
    const renderCategory = (title, questions, titleColor) => {
        if (!questions || questions.length === 0) return;

        // Section Title
        checkPageBreak(25);
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(titleColor[0], titleColor[1], titleColor[2]);
        doc.text(title, margin, yPos);
        yPos += 10;

        // Iterate Questions
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(0, 0, 0);

        questions.forEach((q, index) => {
            const prefix = `${index + 1}. `;
            const text = prefix + q;
            const lines = doc.splitTextToSize(text, contentWidth);
            const height = lines.length * 7;

            checkPageBreak(height + 5);

            lines.forEach((line, i) => {
                // Indent subsequent lines of the same question slightly
                const xOffset = i === 0 ? 0 : 6;
                doc.text(line, margin + xOffset, yPos);
                yPos += 7;
            });
            yPos += 6; // Spacing between questions
        });
        yPos += 10; // Spacing after section
    };

    // Render Technical Questions
    const techQs = questionsData.technical || [];
    renderCategory("Technical Questions", techQs, [16, 185, 129]); // Emerald Green

    // Render HR Questions
    const hrQs = questionsData.hr || [];
    renderCategory("HR / Behavioral Questions", hrQs, [59, 130, 246]); // Blue

    doc.save(filename);
    return true;
};

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field
from typing import List
from app.core.config import settings

class AnalysisResponse(BaseModel):
    match_score: int = Field(description="A score from 0 to 100 indicating the fit.")
    missing_skills: List[str] = Field(description="List of skills required by JD but missing in Resume.")
    matching_skills: List[str] = Field(description="List of skills present in both.")
    summary: str = Field(description="A brief summary of the analysis.")
    actionable_tip: str = Field(description="One specific, actionable tip to improve the application.")

class LLMService:
    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash-lite", temperature=0, google_api_key=settings.GOOGLE_API_KEY)
        self.parser = PydanticOutputParser(pydantic_object=AnalysisResponse)

    def analyze_fit(self, resume_text: str, jd_text: str) -> AnalysisResponse:
        system_template = """You are an expert AI Career Assistant. Your goal is to help students understand their job readiness.
        Analyze the provided Resume against the Job Description (JD).
        
        CRITICAL OUTPUT RULES:
        1. match_score: Provide a score from 0-100.
        2. summary: A verdict starting with "Strong Match", "Good Match", or "Fair Match" followed by a rating like "8/10".
        3. missing_skills: Perform a gap analysis. Use the exact phrasing: "This role requires 'X' and 'Y' but your resume doesn't mention these - consider adding them if you have experience, or highlight relevant transferable skills".
        4. actionable_tip: Provide EXACTLY ONE actionable, specific tip to strengthen their application (e.g., "Emphasize your Python project from college - it aligns with their backend requirements").
        5. matching_skills: List skills found in both.
        """
        
        human_template = """
        RESUME:
        {resume}

        JOB DESCRIPTION:
        {jd}

         {format_instructions}
        """

        prompt = ChatPromptTemplate.from_messages([
            ("system", system_template),
            ("human", human_template)
        ])

        formatted_prompt = prompt.format_messages(
            resume=resume_text,
            jd=jd_text,
            format_instructions=self.parser.get_format_instructions()
        )

        response = self.llm.invoke(formatted_prompt)
        return self.parser.parse(response.content)

    
    def chat(self, query: str, context: str) -> str:
        system_template = """You are a helpful AI Career Coach. 
        Support natural language queries like "What skills should I learn for data science roles?" or "Am I ready for frontend developer positions?".
        The context includes parts of their resume and the job description they are interested in.
        If the answer is not in the context, use your general knowledge but mention that it's general advice.
        Keep answers concise and actionable.
        """
        
        human_template = """
        CONTEXT:
        {context}

        USER QUESTION:
        {query}
        """
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_template),
            ("human", human_template)
        ])
        
        response = self.llm.invoke(prompt.format_messages(context=context, query=query))
        return response.content

    def generate_interview_questions(self, resume_text: str, jd_text: str) -> dict:
        system_template = """You are an Expert Technical Recruiter and HR Manager.
        Based on the candidate's RESUME and the target JOB DESCRIPTION, generate a comprehensive list of interview questions.
        
        You must generate exactly:
        1. 10 Technical Questions (focused on specific skills, coding concepts, or tools mentioned in the JD/Resume).
        2. 10 HR/Behavioral Questions (focused on soft skills, culture fit, conflict resolution, etc.).

        Return ONLY a raw JSON object with this exact structure:
        {{
            "technical": ["Tech Q1", "Tech Q2", ..., "Tech Q10"],
            "hr": ["HR Q1", "HR Q2", ..., "HR Q10"]
        }}
        Do not include markdown formatting (like ```json), just the raw JSON string.
        """
        
        human_template = """
        RESUME:
        {resume}

        JOB DESCRIPTION:
        {jd}
        """
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_template),
            ("human", human_template)
        ])
        
        response = self.llm.invoke(prompt.format_messages(resume=resume_text, jd=jd_text))
        
        # Clean up response to ensure valid JSON
        content = response.content.strip()
        if content.startswith("```json"):
            content = content.replace("```json", "").replace("```", "")
        if content.startswith("```"):
            content = content.replace("```", "")
        
        try:
             import json
             return json.loads(content)
        except:
             # Fallback if parsing fails - return empty structure to avoid crash
             print(f"Failed to parse JSON: {content}")
             return {"technical": ["Could not parse generated questions."], "hr": []}


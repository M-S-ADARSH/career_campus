import io
from pypdf import PdfReader
from docx import Document

class FileParser:
    @staticmethod
    def parse_pdf(file_bytes: bytes) -> str:
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text
        except Exception as e:
            raise ValueError(f"Error parsing PDF: {str(e)}")

    @staticmethod
    def parse_docx(file_bytes: bytes) -> str:
        try:
            doc = Document(io.BytesIO(file_bytes))
            text = "\n".join([para.text for para in doc.paragraphs])
            return text
        except Exception as e:
            raise ValueError(f"Error parsing DOCX: {str(e)}")

    @staticmethod
    def parse_txt(file_bytes: bytes) -> str:
        try:
            return file_bytes.decode("utf-8")
        except Exception as e:
            raise ValueError(f"Error parsing TXT: {str(e)}")

    @staticmethod
    def parse_file(file_content: bytes, filename: str) -> str:
        if filename.lower().endswith('.pdf'):
            return FileParser.parse_pdf(file_content)
        elif filename.lower().endswith('.docx'):
            return FileParser.parse_docx(file_content)
        elif filename.lower().endswith('.txt'):
            return FileParser.parse_txt(file_content)
        else:
            raise ValueError("Unsupported file format")

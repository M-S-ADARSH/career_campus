import sys
import os

# Add parent dir to path so we can import app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.llm import LLMService

def check_llm():
    print("Initializing LLM Service...")
    try:
        service = LLMService()
        print("Service initialized.")
        
        resume = "Experienced Python Developer."
        jd = "Looking for Python Expert."
        
        print("Calling generate_interview_questions...")
        result = service.generate_interview_questions(resume, jd)
        print("Result received:")
        print(result)
        
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    check_llm()

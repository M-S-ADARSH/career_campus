import uuid
from typing import List
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.services.parser import FileParser
from app.services.rag import RAGService
from app.services.llm import LLMService
from app.db import models
from app.api import deps
import json
import traceback

router = APIRouter()
rag_service = RAGService()
llm_service = LLMService()

@router.post("/analyze")
async def analyze_application(
    file: UploadFile = File(None),
    resume_text_input: str = Form(None),
    jd_text: str = Form(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    try:
        # 1. Parse Resume
        if file:
            content = await file.read()
            resume_text = FileParser.parse_file(content, file.filename)
        elif resume_text_input:
            resume_text = resume_text_input
        else:
            raise HTTPException(status_code=400, detail="Must provide either a resume file or text.")
        
        # 2. Generate Session ID
        session_id = str(uuid.uuid4())
        
        # 3. Index Documents (Resume + JD)
        # We add them with session_id metadata to retrieve only relevant info for this user
        rag_service.add_documents(resume_text, metadata={"source": "resume", "session_id": session_id})
        rag_service.add_documents(jd_text, metadata={"source": "jd", "session_id": session_id})
        
        # 4. LLM Analysis
        analysis = llm_service.analyze_fit(resume_text, jd_text)
        
        # 5. Store Result (With User ID)
        db_result = models.AnalysisResult(
            user_id=current_user.id,
            match_score=analysis.match_score,
            missing_skills=json.dumps(analysis.missing_skills),
            matching_skills=json.dumps(analysis.matching_skills),
            summary=analysis.summary,
        )
        db.add(db_result)
        db.commit()
        
        return {
            "session_id": session_id,
            "analysis": analysis.dict(),
            "resume_text": resume_text, # Echo back for follow-up tasks
            "jd_text": jd_text
        }

    except Exception as e:
        print("Error in analyze_application:")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

class InterviewRequest(BaseModel):
    resume_text: str
    jd_text: str

@router.post("/interview")
async def generate_interview(request: InterviewRequest):
    try:
        questions = llm_service.generate_interview_questions(request.resume_text, request.jd_text)
        return {"questions": questions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat")
async def chat_agent(
    query: str = Form(...),
    session_id: str = Form(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    try:
        # 1. Retrieve Context
        docs = rag_service.search(query, k=3, filter={"session_id": session_id})
        context = "\n".join([doc.page_content for doc in docs])
        
        # 2. LLM Answer
        answer = llm_service.chat(query, context)
        
        # 3. Store History
        history = models.ChatHistory(
            user_id=current_user.id,
            session_id=session_id,
            user_message=query,
            ai_response=answer
        )
        db.add(history)
        db.commit()
        
        return {"answer": answer}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history")
def get_user_history(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    results = db.query(models.AnalysisResult).filter(models.AnalysisResult.user_id == current_user.id).order_by(models.AnalysisResult.created_at.desc()).all()
    
    # Parse JSON strings back to lists for response
    history = []
    for r in results:
        history.append({
            "id": r.id,
            "match_score": r.match_score,
            "missing_skills": json.loads(r.missing_skills) if r.missing_skills else [],
            "matching_skills": json.loads(r.matching_skills) if r.matching_skills else [],
            "summary": r.summary,
            "created_at": r.created_at
        })
    return history

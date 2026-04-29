import os
from typing import List
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_community.vectorstores import Chroma
from app.core.config import settings
from langchain_core.documents import Document

class RAGService:
    def __init__(self):
        self.embeddings = GoogleGenerativeAIEmbeddings(model="models/text-embedding-004", google_api_key=settings.GOOGLE_API_KEY)
        self.vector_db = Chroma(
            persist_directory=settings.CHROMA_DB_PATH,
            embedding_function=self.embeddings,
            collection_name="career_assistant_docs"
        )

    def add_documents(self, text: str, metadata: dict):
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        docs = [Document(page_content=x, metadata=metadata) for x in text_splitter.split_text(text)]
        self.vector_db.add_documents(docs)
        self.vector_db.persist()

    def search(self, query: str, k: int = 5, filter: dict = None) -> List[Document]:
        return self.vector_db.similarity_search(query, k=k, filter=filter)

    def clear(self):
        self.vector_db.delete_collection()
        self.vector_db = Chroma(
            persist_directory=settings.CHROMA_DB_PATH,
            embedding_function=self.embeddings,
            collection_name="career_assistant_docs"
        )

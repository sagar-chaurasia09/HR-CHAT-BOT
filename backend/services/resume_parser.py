import io
import re
import fitz  # PyMuPDF
from docx import Document


def parse_pdf(data: bytes) -> str:
    text = []
    with fitz.open(stream=data, filetype="pdf") as doc:
        for page in doc:
            text.append(page.get_text())
    return "\n".join(text)


def parse_docx(data: bytes) -> str:
    f = io.BytesIO(data)
    doc = Document(f)
    parts = [p.text for p in doc.paragraphs]
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                parts.append(cell.text)
    return "\n".join(parts)


def parse_resume(filename: str, data: bytes) -> str:
    name = (filename or "").lower()
    try:
        if name.endswith(".pdf"):
            return parse_pdf(data)
        if name.endswith(".docx"):
            return parse_docx(data)
        if name.endswith(".txt"):
            return data.decode("utf-8", errors="ignore")
    except Exception as e:
        raise ValueError(f"Could not read resume file ({type(e).__name__}). The file may be empty or corrupted.") from e
    raise ValueError("Unsupported file type. Use PDF, DOCX, or TXT.")


EMAIL_RE = re.compile(r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+")
PHONE_RE = re.compile(r"(\+?\d[\d\s\-().]{7,}\d)")


def extract_contact(text: str) -> dict:
    email = EMAIL_RE.search(text)
    phone = PHONE_RE.search(text)
    name = ""
    for line in text.splitlines():
        s = line.strip()
        if s and len(s.split()) <= 5 and s[0].isalpha() and not EMAIL_RE.search(s):
            name = s
            break
    return {
        "name": name,
        "email": email.group(0) if email else "",
        "phone": phone.group(0) if phone else "",
    }

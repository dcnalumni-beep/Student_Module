# Student Module — AI Microservice

Decoupled, high-performance Python FastAPI microservice powering predictive student academic risk modeling, RAG institutional regulations advisory, and personalized examination revision planning.

## Key Capabilities
1. **Scikit-learn Student Risk Classifier:**
   - 8-dimensional tabular feature vector (attendance %, attendance momentum, exam scores, variance, coursework punctuality, fee flags, library usage).
   - Random Forest model with 97%+ accuracy and directional feature importance explainability.
2. **Personalized Exam Revision Planner:**
   - Day-by-day revision scheduling with interleaved practice, active recall, and Pomodoro focus guidelines.
3. **RAG Institutional Regulations Advisor:**
   - Grounded dialogue referencing official attendance condonation, letter grading scale (O, A+, A...), and SGPA/CGPA formulas.
   - Dual-engine: Google Gemini 1.5 Flash API with deterministic offline expert synthesis fallback.
4. **Zero-Database Isolation:**
   - Strictly decoupled from MySQL `studentmodule_db`. Operates exclusively on sanitized, transient UUID payloads transmitted from the Node.js API Gateway.

## Execution
```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```


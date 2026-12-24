from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel # structure define and validation
import joblib
app=FastAPI() #inialization fast api class get pos

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model=joblib.load("linearmodel.pkl")

class datascience(BaseModel):
    StudyHours:float

# end point testing -uvicorn server work routes 
@app.get("/test")
def testing():
    return {

         "messages":"server is running" 
    }
# question:str answer approved  salary //structure 
# var vs ovject a=5 x=[] class object
# data insert post fronetn= enter predication 
#study hr input makrs =output 
# =rendor = url backend // frontend deve = 
# enter u rstudy hr   submit =onclick call https://placement-api-1xvb.onrender.com
@app.post("/insert")
def datainsert(x1:datascience):


    marks=model.predict([[x1.StudyHours]])

    return {
        "u r marks is":marks[0]
    }
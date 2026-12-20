"""Per-account AI credits. Holds prevent concurrent requests spending the same balance."""
from contextlib import contextmanager
import re
from fastapi import APIRouter, Request
from .core import check, db, dump, member, now, uid

router=APIRouter(prefix="/api/me/credits")

def today():
    return (now()+3*3600)//86400  # Türkiye saati

def wallet(c,owner):
    c.execute("INSERT OR IGNORE INTO credits(owner) VALUES(?)",(owner,))
    c.execute("DELETE FROM credit_holds WHERE owner=? AND expires<=?",(owner,now()))
    return c.one("""SELECT balance-COALESCE((SELECT SUM(cost) FROM credit_holds WHERE owner=?),0) AS balance,
                    gift_day AS day FROM credits WHERE owner=?""",owner,owner)

def status(c,owner,bonus=0):
    row=wallet(c,owner)
    return dict(balance=row["balance"],claimed=row["day"]==today(),bonus=bonus)

@router.get("")
def read(r:Request):
    with db(True) as c:
        return status(c,member(c,r)["id"])

@router.post("/gift")
def gift(r:Request):
    with db(True) as c:
        owner=member(c,r)["id"]
        wallet(c,owner)
        day=today()
        changed=c.execute("UPDATE credits SET balance=balance+20,gift_day=? WHERE owner=? AND gift_day<?",(day,owner,day))
        return status(c,owner,20*changed.rowcount)

def price(context,extra=0):
    size=len(context)
    return 5*min(4,1+extra+int(size>350)+int(size>1400)+int(size>3500))

def chat_cost(a,payload):
    history=payload["history"]
    sources=payload["passages"]+payload.get("sources",[])
    context=a.text+(dump(history) if history else "")+(dump(sources) if sources else "")
    if payload.get("study_deck"):context+=dump(payload["study_deck"])
    structured=re.search(r"quiz|test\b|soruluk|fla(?:ş|sh)[ -]?(?:card|kart)|\bkartlar|çoktan seçmeli",a.text,re.I)
    return price(context,int(bool(structured))+int(a.depth=="Ayrıntılı")+int(bool(sources)))

def reserve(c,owner,cost):
    available=wallet(c,owner)["balance"]
    check(available>=cost,402,f"Bu işlem için {cost} kredi gerekiyor. Kullanılabilir kredin {available}.")
    key=uid()
    c.execute("INSERT INTO credit_holds VALUES(?,?,?,?)",(key,owner,cost,now()+300))
    return key

def finish(c,key,success):
    hold=c.one("SELECT * FROM credit_holds WHERE id=?",key)
    if not hold:return 0
    c.execute("DELETE FROM credit_holds WHERE id=?",(key,))
    if not success:return 0
    c.execute("UPDATE credits SET balance=balance-? WHERE owner=?",(hold["cost"],hold["owner"]))
    return hold["cost"]

@contextmanager
def charge(r,cost):
    with db(True) as c:
        key=reserve(c,member(c,r)["id"],cost)
    success=False
    try:
        yield
        success=True
    finally:
        with db(True) as c:
            r.state.credits=finish(c,key,success)

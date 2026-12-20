PRAGMA journal_mode=WAL;
BEGIN;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT DEFAULT 'student', age TEXT DEFAULT 'unknown', until INTEGER DEFAULT 0, institution TEXT DEFAULT '', contact TEXT DEFAULT '', example INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS profiles(owner TEXT PRIMARY KEY REFERENCES users, value TEXT NOT NULL, rev INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, owner TEXT REFERENCES users, expires INTEGER);
CREATE TABLE IF NOT EXISTS quota(id TEXT PRIMARY KEY,n INTEGER,expires INTEGER);
CREATE TABLE IF NOT EXISTS progress(owner TEXT REFERENCES users, course TEXT, state INTEGER, PRIMARY KEY(owner,course));
CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY,owner TEXT REFERENCES users, course TEXT, closed INTEGER DEFAULT 0);
CREATE UNIQUE INDEX IF NOT EXISTS single_open ON requests(owner,course) WHERE closed=0;
CREATE TABLE IF NOT EXISTS hints(id TEXT PRIMARY KEY,request TEXT REFERENCES requests,owner TEXT REFERENCES users,choice INTEGER, helpful INTEGER DEFAULT 0,UNIQUE(request,owner));
CREATE TABLE IF NOT EXISTS threads(id TEXT PRIMARY KEY,owner TEXT REFERENCES users,mode TEXT,title TEXT,updated INTEGER);
CREATE TABLE IF NOT EXISTS turns(id TEXT, owner TEXT, thread TEXT REFERENCES threads ON DELETE CASCADE, text TEXT,state TEXT,answer TEXT,created INTEGER,source TEXT,PRIMARY KEY(owner,id));
CREATE TABLE IF NOT EXISTS deleted(owner TEXT,id TEXT,PRIMARY KEY(owner,id));
CREATE TABLE IF NOT EXISTS resources(id TEXT PRIMARY KEY, series TEXT, rev INTEGER,owner TEXT,kind TEXT,title TEXT,topic TEXT,level TEXT,lang TEXT,body TEXT,rights TEXT,status TEXT,review TEXT DEFAULT '',reviewer TEXT, created INTEGER, UNIQUE(series,rev));
CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, owner TEXT,status TEXT,result TEXT);
CREATE TABLE IF NOT EXISTS marks(owner TEXT, resource TEXT, position INTEGER,saved INTEGER DEFAULT 0,done INTEGER DEFAULT 0,PRIMARY KEY(owner,resource));
CREATE TABLE IF NOT EXISTS plans(owner TEXT PRIMARY KEY,rev INTEGER,steps TEXT);
CREATE TABLE IF NOT EXISTS words(owner TEXT,pair TEXT,word TEXT,source TEXT,meaning TEXT,score INTEGER DEFAULT 0,PRIMARY KEY(owner,pair,word,source));
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, owner TEXT, mode TEXT,kind TEXT,questions TEXT,answers TEXT,deadline INTEGER,score INTEGER, revision INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS appeals(owner TEXT,attempt TEXT,item TEXT,reason TEXT,decision TEXT,PRIMARY KEY(attempt,item));
CREATE TABLE IF NOT EXISTS scores(attempt TEXT,score INTEGER,note TEXT,created INTEGER);
CREATE TABLE IF NOT EXISTS applications(id TEXT PRIMARY KEY,owner TEXT,role TEXT,institution TEXT,proof TEXT,status TEXT,note TEXT);
CREATE TABLE IF NOT EXISTS follows(channel TEXT,owner TEXT,state TEXT, muted INTEGER DEFAULT 0,PRIMARY KEY(channel,owner));
CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,owner TEXT,channel TEXT,parent TEXT,body TEXT,status TEXT);
CREATE TABLE IF NOT EXISTS offers(id TEXT PRIMARY KEY,channel TEXT,owner TEXT,kind TEXT,state TEXT,expires INTEGER,unread INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS notices(id TEXT PRIMARY KEY,owner TEXT,title TEXT,unread INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS support(id TEXT PRIMARY KEY,owner TEXT,expert TEXT,question TEXT,state TEXT,answer TEXT);
CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY,owner TEXT,kind TEXT,target TEXT,reason TEXT,state TEXT);
PRAGMA user_version=1;
CREATE TABLE IF NOT EXISTS school_roles(owner TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE, role TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS school_links(student TEXT REFERENCES users ON DELETE CASCADE, adult TEXT REFERENCES users ON DELETE CASCADE, PRIMARY KEY(student,adult));
CREATE TABLE IF NOT EXISTS school_entries(id TEXT PRIMARY KEY, student TEXT REFERENCES users ON DELETE CASCADE, teacher TEXT REFERENCES users ON DELETE CASCADE, day TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, answer TEXT, score INTEGER);
CREATE TABLE IF NOT EXISTS task_details(
    task TEXT PRIMARY KEY REFERENCES school_entries(id) ON DELETE CASCADE,
    simplified TEXT NOT NULL DEFAULT '', draft INTEGER, feedback TEXT NOT NULL DEFAULT '',
    revision INTEGER NOT NULL DEFAULT 0, notice TEXT UNIQUE REFERENCES notices(id) ON DELETE SET NULL
);
COMMIT;
CREATE TABLE IF NOT EXISTS corrections(item TEXT PRIMARY KEY,answer INTEGER,reason TEXT);
CREATE TABLE IF NOT EXISTS recovery(owner TEXT PRIMARY KEY REFERENCES users,code TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS sync(id TEXT PRIMARY KEY,owner TEXT,resource TEXT,created INTEGER);
CREATE TABLE IF NOT EXISTS activities(id TEXT PRIMARY KEY,owner TEXT,fingerprint TEXT,task TEXT,items TEXT,answers TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY,owner TEXT REFERENCES users,kind TEXT,title TEXT,body TEXT,url TEXT,created INTEGER);
CREATE INDEX IF NOT EXISTS sources_owner ON sources(owner,created);

CREATE TABLE IF NOT EXISTS family_settings(
    student TEXT NOT NULL, adult TEXT NOT NULL, pin TEXT, topics TEXT NOT NULL DEFAULT '[]',
    PRIMARY KEY(student,adult),
    FOREIGN KEY(student,adult) REFERENCES school_links(student,adult) ON DELETE CASCADE
);
INSERT OR IGNORE INTO family_settings(student,adult)
SELECT l.student,l.adult FROM school_links l JOIN school_roles r ON r.owner=l.adult WHERE r.role='parent';

CREATE TABLE IF NOT EXISTS credits(
 owner TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE,
 balance INTEGER NOT NULL DEFAULT 250 CHECK(balance>=0),
 gift_day INTEGER NOT NULL DEFAULT -1
);
CREATE TABLE IF NOT EXISTS credit_holds(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES credits ON DELETE CASCADE,
 cost INTEGER NOT NULL CHECK(cost IN (5,10,15,20)), expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS credit_holds_owner ON credit_holds(owner,expires);

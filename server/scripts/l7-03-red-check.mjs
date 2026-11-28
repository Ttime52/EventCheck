import {loadEnvFile} from 'node:process';
import {spawnSync} from 'node:child_process';
import {writeFileSync,existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../..',import.meta.url));process.chdir(root);
const shellDatabaseUrl=process.env.DATABASE_URL;
let configSource='existing shell DATABASE_URL';
if(!shellDatabaseUrl){loadEnvFile('.env');process.env.DATABASE_URL=process.env.E2E_DATABASE_URL;configSource='E2E_DATABASE_URL loaded from .env';}
let u;try{u=new URL(process.env.DATABASE_URL??'');}catch{throw new Error('Missing or invalid isolated test configuration');}
if(u.protocol!=='postgresql:'||u.hostname!=='127.0.0.1'||u.port!=='5433'||u.pathname!=='/eventcheck_test'||u.searchParams.get('schema')!=='public')throw new Error('Isolation guard rejected effective target');
const require=createRequire(root+'/package.json');const {PrismaClient}=require('@prisma/client');const p=new PrismaClient();
try{const [r]=await p.$queryRaw`SELECT current_database() AS database, current_schema() AS schema`;if(r.database!=='eventcheck_test'||r.schema!=='public')throw new Error('Database identity mismatch');}finally{await p.$disconnect();}
const jobs={baseline:['npm','run','test','--workspace','server','--','src/auth.integration.test.ts','--no-file-parallelism'],exact:['npm','run','test','--workspace','server','--','src/l7-auth.integration.test.ts','--no-file-parallelism','-t','TEST-L7-01-02'],suite:['npm','run','test','--workspace','server','--','src/l7-auth.integration.test.ts','--no-file-parallelism'],preserved:['npm','run','test','--workspace','server','--','src/l7-auth.integration.test.ts','--no-file-parallelism','-t','TEST-L7-01-01|TEST-L7-01-04|TEST-L7-01-05|TEST-L7-01-06|TEST-L7-01-07']};
const action=process.argv[2];if(!jobs[action])throw new Error('Unknown action');
const label=new Date().toISOString().replace(/[:.]/g,'-');
const output=`${root}/docs/labs/lab-07/evidence/l7-03/${action}-${label}.txt`;if(existsSync(output))throw new Error('Refusing to overwrite evidence');
const cmd=jobs[action];const started=new Date().toLocaleString('sv-SE',{timeZone:'Asia/Bangkok'});
const git=(args)=>spawnSync('git',args,{cwd:root,encoding:'utf8'});
const headResult=git(['rev-parse','HEAD']);
if(headResult.status!==0)throw new Error('Unable to read Git HEAD');
const statusResult=git(['status','--short']);
if(statusResult.status!==0)throw new Error('Unable to read Git working-tree status');
const sourceHash=(path)=>createHash('sha256').update(readFileSync(`${root}/${path}`)).digest('hex');
const sourceSha=sourceHash('server/src/l7-auth.integration.test.ts');
const authSha=sourceHash('server/src/auth.ts');
const r=spawnSync(cmd[0],cmd.slice(1),{cwd:root,env:process.env,encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
const text=(r.stdout??'')+(r.stderr??'');const safe=text.replace(/eventcheck_session=[^;\s"']+/g,'eventcheck_session=[REDACTED]').replace(/postgres(?:ql)?:\/\/[^\s"']+/g,'[DATABASE CONNECTION REDACTED]');
const executionError=r.error?`${r.error.name}: ${r.error.message}`:null;
const outcome=executionError?`PROCESS ERROR (${r.error.code??r.error.name})`:r.signal?`TERMINATED BY SIGNAL ${r.signal}`:r.status===null?'UNKNOWN PROCESS OUTCOME':`EXIT ${r.status}`;
const worktree=statusResult.stdout.trim()||'(clean)';
writeFileSync(output,`Issue #73 — ${action}\nStarted: ${started} Asia/Bangkok\nHEAD: ${headResult.stdout.trim()}\nWorking-tree status at launch:\n${worktree}\nTest source SHA-256: ${sourceSha}\nProduction authentication source SHA-256: ${authSha}\nCommand argv: ${JSON.stringify(cmd)}\nOutcome: ${outcome}\nExit code: ${r.status??'not available'}\nSignal: ${r.signal??'none'}\nProcess error: ${executionError??'none'}\nTimed out: ${r.error?.code==='ETIMEDOUT'?'yes':'no'}\nDatabase config source: ${configSource}\nGuard: 127.0.0.1:5433/eventcheck_test?schema=public; connected database/schema verified read-only before test execution\nNo credential values recorded.\n\n${safe}`);
console.log(safe.slice(-5500));console.log('Outcome:',outcome,'exit:',r.status,'signal:',r.signal??'none','error:',executionError??'none','recorded:',output);process.exitCode=executionError||r.signal||r.status===null?2:r.status;

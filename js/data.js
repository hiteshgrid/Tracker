/* GATE Forest data: built-in session templates. Each session = {days:[{title,tasks:[{t,tag}]}]} */
(function(){
"use strict";
var DAY=86400000;
var GA=["percentages","ratio and proportion","averages","time and work","speed, distance and time","profit and loss","simple and compound interest","mixtures and alligation","number series","data interpretation","logical puzzles","seating arrangements","syllogisms","grammar and sentence correction","vocabulary and analogies","reading comprehension"];
var QUOTES=["A tree is a day. Plant today's.","Marks are built from small, finished days.","You do not need a perfect day. You need a finished one.","Yesterday's errors are today's easy marks.","Solve it once on paper and it is yours in the exam.","Fifty solved questions this week is fifty fewer surprises on exam day.","Slow days still plant trees.","The forest only grows if you show up tomorrow."];

var SUN="Sunday";
var W=[
 {n:"Linear Algebra and Python basics",a:"Linear Algebra",c:"Programming",days:[
  ["Determinant, inverse, rank, nullity and special matrices","15 questions on determinant, inverse and rank","Python: variables, types, operators, if/else, loops, range()"],
  ["Linear systems, Gaussian elimination, consistency, rank-nullity","15 questions on linear systems and rank-nullity","Python: functions, return values, default arguments, scope"],
  ["Eigenvalues and eigenvectors of 2x2 and 3x3 matrices, trace and determinant","15 eigenvalue questions, including matrix powers","Python: lists, tuples, dicts, sets, strings, slicing, comprehensions"],
  ["Projection, idempotent and orthogonal matrices, quadratic forms","15 questions on projections and quadratic forms","Python: recursion basics (factorial, Fibonacci, call counts)"],
  ["Vector spaces, subspaces, independence, basis, dimension; what SVD is","15 questions on subspaces and independence","Python tracing: 10 short programs, predict the output first"],
  ["Every Linear Algebra question from GATE DA 2024, 2025 and 2026","Re-study the weak topics and redo missed questions","Python tracing: 10 more programs with default arguments and scope"],
  ["Checkpoint: 20 Linear Algebra questions in 45 min (target 14 correct)",["Reread the error log and rewrite each wrong answer","Revision"],["Checkpoint: trace 10 Python programs (target 8 correct)","Programming"]]
 ]},
 {n:"Calculus and Python tracing",a:"Calculus",c:"Programming",days:[
  ["Limits and continuity","15 questions on limits and continuity","Python: recursion practice, base cases and call counts"],
  ["Differentiability and derivative rules","15 questions on derivatives","Python: closures and variable scope"],
  ["Maxima and minima, second derivative test","15 questions on maxima and minima","Python: mutable default arguments and list aliasing"],
  ["Taylor and Maclaurin series: e^x, sin x, cos x, ln(1+x)","15 questions on series","Python tracing: 10 programs"],
  ["Gradient descent in one variable: update rule and learning rate","15 optimization questions","Python: stacks and queues using lists"],
  ["Every Calculus & Optimization question from GATE DA 2024 to 2026","Redo missed questions and update the formula sheet","Python PYQ tracing questions"],
  [["Checkpoint: trace 10 Python programs in 30 min (target 8 correct)","Programming"],"20 Calculus questions in 40 min (target 13 correct)",["Reread the error log; revise Linear Algebra for 60 min","Revision"]]
 ]},
 {n:"Probability, part 1",a:"Probability",c:"Programming",days:[
  ["Counting: permutations, combinations, inclusion-exclusion","20 counting questions","DSA: Big-O notation and time complexity"],
  ["Probability axioms, conditional probability, independence","20 questions on conditional probability","DSA: arrays, linear and binary search"],
  ["Total probability and Bayes' theorem","20 Bayes' theorem questions","DSA: bubble, insertion and selection sort"],
  ["Random variables, PMF, expectation","15 questions on random variables and expectation","DSA: stacks and queues"],
  ["Variance, standard deviation, mean, median, mode","15 questions on variance and moments","DSA: linked lists"],
  ["Every Probability question from GATE DA 2024 to 2026 on these topics","Redo missed questions","DSA tracing: 10 programs"],
  ["Checkpoint: 25 probability questions in 50 min (target 17 correct)",["Reread the error log and rewrite wrong answers","Revision"],["Revise Week 1 and 2 notes for 60 min","Revision"]]
 ]},
 {n:"Probability, part 2",a:"Probability",c:"Programming",days:[
  ["Bernoulli and Binomial distributions","15 questions","DSA: trees, binary tree and BST basics"],
  ["Poisson and Geometric distributions","15 questions","DSA: tree traversals"],
  ["Uniform and Exponential distributions, memoryless property","15 questions","DSA: hash tables"],
  ["Normal and standard normal, PDF and CDF","15 questions","DSA: merge sort and quicksort recurrences"],
  ["Joint distributions, covariance, correlation","15 questions","DSA: recursion on trees"],
  ["CLT, confidence intervals, hypothesis tests (t and Chi-square)","15 questions","DSA tracing: 10 programs"],
  [["Test 1: Maths sectional (Probability, Linear Algebra, Calculus), 30 marks in 60 min","Mocks"],["Review every wrong answer and update the error log","Revision"],["Revise the formula sheets for weeks 1 to 4","Revision"]]
 ]},
 {n:"Data structures and algorithms",a:"Programming",c:"DBMS",days:[
  ["Sorting: bubble, insertion, selection, with swap and comparison counts","15 sorting questions","SQL: SELECT, WHERE, ORDER BY"],
  ["Merge sort, quicksort and their recurrences","15 questions","SQL: joins"],
  ["Binary search, hashing, complexity analysis","15 questions","SQL: GROUP BY, HAVING, aggregates"],
  ["Stacks, queues, linked lists","15 questions","SQL: subqueries"],
  ["Trees: BST, traversals, height","15 questions","ER model and relational model basics"],
  ["Graphs: BFS, DFS, reachability, Dijkstra","15 questions","SQL practice: 15 queries"],
  ["Checkpoint: 20 DSA questions from past papers in 45 min (target 14 correct)",["Reread the error log","Revision"],["Revise the Probability formula sheet for 60 min","Revision"]]
 ]},
 {n:"Databases and warehousing",a:"DBMS",c:"DBMS",days:[
  ["ER model, relational model, keys","15 questions","Data warehousing: OLAP, roll-up and drill-down"],
  ["Relational algebra and tuple calculus","15 questions","Data cubes and concept hierarchies"],
  ["SQL joins, GROUP BY, HAVING","15 SQL queries","Star and snowflake schemas"],
  ["Correlated subqueries and aggregates","15 questions","DBMS past-paper set"],
  ["Functional dependencies, closure, candidate keys","15 questions","File organisation and indexing review"],
  ["Normal forms (1NF to BCNF), B+ trees, indexing","15 questions","B+ tree insertion: practise on 5 trees"],
  [["Test 2: Programming + DBMS, 30 marks in 60 min","Mocks"],["Review wrong answers and update the error log","Revision"],["Revise weeks 5 and 6 notes","Revision"]]
 ]},
 {n:"Machine learning, part 1",a:"Machine Learning",c:"AI",days:[
  ["Linear regression and least squares","15 questions","AI: uninformed search, BFS and DFS"],
  ["Ridge, L1 and L2 regularization","15 questions","AI: uniform cost search and iterative deepening"],
  ["Logistic regression, sigmoid, log-loss","15 questions","AI: A* search, admissible and consistent heuristics"],
  ["k-NN and the bias-variance trade-off","15 questions","AI: minimax"],
  ["Cross-validation (LOOCV, k-fold), accuracy, precision, recall","15 questions","AI: alpha-beta pruning"],
  ["Gradient descent and SGD","15 questions","AI past-paper set"],
  ["Checkpoint: 25 ML questions in 50 min (target 17 correct)",["Reread the error log","Revision"],["Revise Probability (Bayes) for 60 min","Revision"]]
 ]},
 {n:"Machine learning, part 2 and AI",a:"Machine Learning",c:"AI",days:[
  ["k-means and k-medoid clustering","15 questions","AI: propositional logic, entailment, equivalence"],
  ["Hierarchical clustering and linkage","15 questions","AI: first-order logic and resolution"],
  ["PCA: covariance, eigenvectors, explained variance","15 questions","AI: Bayesian network independence"],
  ["Decision trees (entropy, Gini) and Naive Bayes","15 questions","AI: variable elimination (if time)"],
  ["SVM, MLP and parameter counting","15 questions","AI revision set"],
  ["Every ML question from GATE DA 2024 to 2026","Redo missed questions","Every AI question from GATE DA 2024 to 2026"],
  [["Test 3: ML + AI, 30 marks in 60 min","Mocks"],["Review wrong answers and update the error log","Revision"],["Revise weeks 7 and 8 notes","Revision"]]
 ]},
 {n:"Past papers and mocks",a:"Mocks",c:"Revision",days:[
  ["Solve the GATE DA 2026 paper, timed, 3 hours","Mark it and list every lost mark","Revise your weakest subject"],
  ["Fix every error from the 2026 paper and re-solve the missed questions","Update the formula sheets","Revise your weakest subject"],
  ["Solve the GATE DA 2025 paper, timed, 3 hours","Mark it and list every lost mark","Revise your second-weakest subject"],
  ["Fix every error from the 2025 paper","Update the formula sheets","Revise your second-weakest subject"],
  ["Solve the GATE DA 2024 paper, timed, 3 hours","Mark it and list every lost mark","Revise the weak topics"],
  ["Fix every error from the 2024 paper","Rebuild the error log by topic","Revise the weak topics"],
  ["Full mock 1: 3 hours at your exam time of day","Review where marks leaked: concept, calculation or time","Plan the final week"]
 ]},
 {n:"Final mocks, revision and rest",a:"Mocks",c:"Revision",days:[
  ["Full mock 2: 3 hours","Review the mock","Revise the formula sheets"],
  ["Fix mock 2 errors and reread the whole error log","Revise your weakest subject","Two timed General Aptitude sets"],
  ["Full mock 3: 3 hours","Review the mock","Revise the formula sheets"],
  ["Reread the error log and formula sheets; no new topics","Light solving: 20 mixed easy questions","Check admit card, exam centre and documents"],
  ["Light revision only (2 hours), then rest","Pack documents and plan travel","Sleep early"]
 ]}
];

function item(x,def){return typeof x==="string"?{t:x,tag:def}:{t:x[0],tag:x[1]}}
function weekOf(i){return i===0?0:Math.floor((i-1)/7)}

/* ---- GATE DA 2027 (default) ---- */
function gateDays(start){
  var days=[],N=69;
  days.push({title:"Setup and first session",tasks:[
    {t:"Confirm GATE 2027 registration on gate2027.iitm.ac.in and check the deadline and late fee",tag:"Setup"},
    {t:"Download the official GATE 2027 DA syllabus PDF",tag:"Setup"},
    {t:"Note your DA exam date and city choices",tag:"Setup"},
    {t:"Download the GATE DA 2024, 2025 and 2026 question papers",tag:"Setup"},
    {t:"Install Python 3 or open Google Colab and print your name",tag:"Setup"},
    {t:"Create a notebook: Error log, Formula sheet, Daily log",tag:"Setup"},
    {t:"Linear Algebra: vectors, matrices, addition, multiplication, transpose (1.5 h)",tag:"Linear Algebra"},
    {t:"Solve 10 basic matrix questions and log mistakes",tag:"Linear Algebra"},
    {t:"General Aptitude: 10 percentage questions",tag:"Aptitude"},
    {t:"Write today's hours in the Daily log and sleep by 11:30 pm",tag:"Revision"}]});
  for(var i=1;i<N;i++){
    var w=weekOf(i),k=(i-1)%7,wk=W[w],row=wk.days[k];
    var date=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i),sun=date.getDay()===0;
    var a=item(row[0],wk.a),b=item(row[1],wk.a),c=item(row[2],wk.c),dt;
    if(w>=8)dt="General Aptitude: timed set of 10 questions in 20 minutes";
    else if(sun)dt="General Aptitude: timed set of 10 mixed questions, then review";
    else dt="General Aptitude: "+GA[i%GA.length]+", 15 questions";
    days.push({title:wk.n,tasks:[a,b,c,{t:dt,tag:"Aptitude"},{t:"Revise the day, update the error log, write hours in the Daily log",tag:"Revision"}]});
  }
  return days;
}

/* ---- other templates built from compact specs ---- */
function simple(titles,tasksFor){
  return titles.map(function(t,i){return {title:t,tasks:tasksFor(i,t)}});
}
function rep(n,fn){var a=[];for(var i=0;i<n;i++)a.push(fn(i));return a}

function fitnessDays(){
  var plan=["Full body: squats, push-ups, plank","Walk or run 30 min","Core and mobility","Strength: lunges, rows, dips","Cardio intervals 20 min","Long walk or sport","Rest and stretch"];
  return rep(30,function(i){return {title:"Week "+(Math.floor(i/7)+1),tasks:[
    {t:plan[i%7]+(i>=14&&i%7!==6?" (add one more round)":""),tag:"Training"},
    {t:"Drink 3 litres of water",tag:"Habits"},
    {t:"Eat protein with every meal",tag:"Habits"},
    {t:"10 minutes of stretching",tag:"Mobility"},
    {t:"Sleep by 11 pm",tag:"Recovery"}]}});
}
function codeDays(){
  var topics=["Arrays","Strings","Hashing","Two pointers","Sliding window","Stacks","Queues","Linked lists","Recursion","Sorting","Binary search","Trees","BST","Heaps","Graphs BFS","Graphs DFS","Greedy","Dynamic programming 1","Dynamic programming 2","Backtracking","Tries","Bit tricks","Intervals","Math","Mixed set 1","Mixed set 2","Mock contest","Review weak topics","Mock contest 2","Final review"];
  return topics.map(function(t){return {title:t,tasks:[
    {t:t+": read one short explanation and write the idea in your own words",tag:"Learn"},
    {t:t+": solve 2 easy problems",tag:"Practice"},
    {t:t+": solve 1 medium problem",tag:"Practice"},
    {t:"Write down one mistake or pattern in your notes",tag:"Reflect"}]}});
}
function langDays(){
  return rep(30,function(i){return {title:"Day "+(i+1),tasks:[
    {t:"Learn 10 new words and say each aloud",tag:"Vocabulary"},
    {t:"15 minutes of listening (podcast, song or video)",tag:"Listening"},
    {t:"Write 5 sentences using today's words",tag:"Writing"},
    {t:(i%7===6)?"Speak for 5 minutes about your week":"Review yesterday's words",tag:"Speaking"}]}});
}
function blankDays(n){
  return rep(n,function(i){return {title:"Day "+(i+1),tasks:[{t:"Your first task for this day (tap the pencil to edit)",tag:"Task"}]}});
}

function iso(d){var m=d.getMonth()+1,dd=d.getDate();return d.getFullYear()+"-"+(m<10?"0":"")+m+"-"+(dd<10?"0":"")+dd}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate())}

window.TEMPLATES={
  gate:{name:"GATE DA 2027",emoji:"🎓",goalLabel:"Projected marks",unit:"marks",outOf:100,base:8,target:45,
    start:"2026-11-29",exam:"2027-02-06",examLabel:"GATE DA first date",mapping:true,
    build:function(s){return gateDays(s)},
    blurb:"The 10-week, 69-day plan to reach about 40+ marks from zero."},
  code:{name:"30-day coding sprint",emoji:"💻",goalLabel:"Skill level",unit:"%",outOf:100,base:10,target:80,
    start:iso(today()),exam:"",examLabel:"Sprint ends",build:codeDays,blurb:"One topic a day: learn, practice, reflect."},
  fit:{name:"30-day fitness",emoji:"💪",goalLabel:"Fitness level",unit:"%",outOf:100,base:20,target:75,
    start:iso(today()),exam:"",examLabel:"Challenge ends",build:fitnessDays,blurb:"Training, water, protein, sleep. Rest on day 7."},
  lang:{name:"30-day language",emoji:"🗣️",goalLabel:"Fluency",unit:"%",outOf:100,base:5,target:60,
    start:iso(today()),exam:"",examLabel:"Challenge ends",build:langDays,blurb:"Words, listening, writing and speaking daily."},
  blank:{name:"My own session",emoji:"🌱",goalLabel:"Progress",unit:"%",outOf:100,base:0,target:100,
    start:iso(today()),exam:"",examLabel:"Target date",build:function(){return blankDays(21)},blurb:"Start empty and write every task yourself."}
};
window.TEMPLATES.iso=iso;
window.QUOTES=QUOTES;
})();

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";

/* NOTIFICATION PERMISSION */
if (Notification.permission !== "granted") {
    Notification.requestPermission();
}

/* ADD TASK */
function addTask(){

    const text = taskInput.value;
    const date = taskDate.value;
    const priority = document.getElementById("priority").value;
    const category = document.getElementById("category").value;

    if(!text) return alert("Enter task");

    tasks.push({
        text,
        date,
        priority,
        category,
        completed:false,
        notified:false
    });

    saveTasks();
    renderTasks();

    taskInput.value="";
}

/* SAVE */
function saveTasks(){
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

/* FILTER */
function setFilter(type){
    filter = type;
    renderTasks();
}

/* COUNTDOWN */
function countdown(date){
    if(!date) return "No date";

    const due = new Date(date);
    const now = new Date();
    const diff = due - now;

    const days = Math.ceil(diff/(1000*60*60*24));

    if(days>0) return days+" days left";
    if(days===0) return "Due Today";
    return "Overdue";
}

/* NOTIFICATION */
function notify(task){
    if(Notification.permission==="granted"){
        new Notification("📌 Task Due Today!",{
            body:task.text
        });
    }
}

/* RENDER */
function renderTasks(){

    const list = document.getElementById("taskList");
    list.innerHTML="";

    const search = document
        .getElementById("search")
        .value.toLowerCase();

    tasks
    .filter(t=>{
        if(filter==="completed") return t.completed;
        if(filter==="pending") return !t.completed;
        return true;
    })
    .filter(t=>t.text.toLowerCase().includes(search))
    .forEach((task,i)=>{

        /* Notification check */
        const today = new Date().toISOString().split("T")[0];
        if(task.date===today && !task.notified){
            notify(task);
            task.notified=true;
            saveTasks();
        }

        const li=document.createElement("li");
        li.classList.add(task.priority.toLowerCase());

        li.innerHTML=`
        <span onclick="toggleComplete(${i})">
        ${task.completed?"✅":"⬜"}
        ${task.text}<br>
        📅 ${task.date||"No date"} |
        ⏰ ${countdown(task.date)} |
        📂 ${task.category}
        </span>

        <button onclick="deleteTask(${i},this)">❌</button>
        `;

        list.appendChild(li);
    });

    updateProgress();
    updateChart();
}

/* TOGGLE COMPLETE */
function toggleComplete(i){
    tasks[i].completed=!tasks[i].completed;
    saveTasks();
    renderTasks();
}

/* DELETE */
function deleteTask(i,btn){
    const li=btn.parentElement;
    li.classList.add("fadeOut");

    setTimeout(()=>{
        tasks.splice(i,1);
        saveTasks();
        renderTasks();
    },300);
}

/* PROGRESS */
function updateProgress(){

    const total=tasks.length;
    const done=tasks.filter(t=>t.completed).length;

    const percent=total?(done/total)*100:0;

    progressBar.style.width=percent+"%";
    progressText.innerText=
        `${done}/${total} Completed`;
}

/* CHART */
let chart;

function updateChart(){

    const completed=tasks.filter(t=>t.completed).length;
    const pending=tasks.length-completed;

    const ctx=document.getElementById("taskChart");

    if(chart) chart.destroy();

    chart=new Chart(ctx,{
        type:"doughnut",
        data:{
            labels:["Completed","Pending"],
            datasets:[{
                data:[completed,pending]
            }]
        }
    });
}

/* SEARCH LIVE */
document.getElementById("search")
.addEventListener("input",renderTasks);

/* INITIAL LOAD */
renderTasks();

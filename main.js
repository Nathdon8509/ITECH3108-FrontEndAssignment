function loadLoginScreen() {
	document.body.innerHTML = `<form><textarea id="usernameField"></textarea><br><button id="submit">Submit</button></form><br><p id="loginerror"></p>`;
}
//tests whether the username inputted in the textarea matches a user name in the database
//if there is a match the input is stored in logged_in_user variable and the function is display the data and next 'page' is called.
async function test() {
	
	let url = "http://localhost:7777/api/users/"+usernameInput.value;

	event.preventDefault();
	const result = await fetch(url);
	const resulttext = await result.text();
	console.log(await resulttext);
	console.log(usernameInput.value);
	
	if (!result.ok) {
		document.getElementById("loginerror").textContent = "Error try diff";
	} else if (result.ok) {
		logged_in_user=usernameInput.value;
		document.body.innerHTML = `<div id="listOfThreads"></div>`;
		
		populate_thread_list();
	}
	
}
//login screen loaded and button calls test function
loadLoginScreen();
usernameInput = document.getElementById("usernameField");

buttonsubmit = document.getElementById("submit");
var logged_in_user;
var div_list_of_threads;

buttonsubmit.addEventListener('click', test);

let interval_refreshing;



var opened_thread = "none";
//this function is called every 10 seconds by interval and also when submit or delete buttons are clicked
async function populate_thread_list() {
	if (!interval_refreshing) {
		interval_refreshing = setInterval(populate_thread_list, 10000);
	}
	//sets interval
	let persist_userinput;
	if (document.getElementById("posttextarea") != null) {
		persist_userinput = document.getElementById("posttextarea").value;
	}
	document.getElementById("listOfThreads").innerHTML = ``;
	//saves input in textarea if a post is open 
	let thread_data = await fetch("http://localhost:7777/api/threads");
	div_list_of_threads = document.getElementById("listOfThreads");
	let thread_data_text = await thread_data.text();
	thread_list_obj = JSON.parse(await thread_data_text);
	for (var single_thread in thread_list_obj) {
		let postdiv = document.createElement("div");
		let p = document.createElement("h4");
		//this loop adds all the threads to the screen and saves the thread id from the database in class attribute to be accessed later
		p.textContent = thread_list_obj[single_thread].thread_title;
		postdiv.setAttribute("class", thread_list_obj[single_thread].id);
		p.setAttribute("id", thread_list_obj[single_thread].id);
		p.addEventListener("click", test2);
		postdiv.append(p);
		
		div_list_of_threads.append(postdiv);
	}
	let newthreadbutton = document.createElement("button");
	newthreadbutton.textContent = "New thread";
	newthreadbutton.setAttribute("id", "newthread");
	newthreadbutton.addEventListener("click", createNewThread);
	div_list_of_threads.append(newthreadbutton);
	
	if (opened_thread != "none") {
		let post_data = await fetch("http://localhost:7777/api/threads/" + opened_thread);
		let postdatatext = await post_data.text();
		
		let list_of_posts = JSON.parse(await postdatatext);
		for (var single_post in list_of_posts.posts) {
			let divsinglepost = document.createElement("div");
			let comment = document.createElement("p");
			let user_label = document.createElement("p");
			user_label.setAttribute("class", "user_label");
			comment.textContent = list_of_posts.posts[single_post].text;
			user_label.textContent = list_of_posts.posts[single_post].user;
			divsinglepost.append(comment);
			divsinglepost.append(user_label);
			document.getElementsByClassName(opened_thread)[0].append(divsinglepost);
			//this loop does similar job as thread loop but for posts if the user has clicked on a 'link'
		}
		let posttextarea = document.createElement("textarea");
		posttextarea.setAttribute("id", "posttextarea");
		posttextarea.textContent = persist_userinput;
		document.getElementsByClassName(opened_thread)[0].append(posttextarea);
		let postbutton = document.createElement("button");
		postbutton.setAttribute("id", "postbutton");
		postbutton.addEventListener("click", sendPost);
		postbutton.textContent = "Post";
		let deletebutton = document.createElement("button");
		deletebutton.textContent = "Delete thread";
		deletebutton.setAttribute("id", "deletebutton");
		deletebutton.addEventListener("click", deleteThread);
		document.getElementsByClassName(opened_thread)[0].append(postbutton);
		document.getElementsByClassName(opened_thread)[0].append(deletebutton);
		document.getElementById("posttextarea").focus();
		document.getElementById("posttextarea").selectionStart = document.getElementById("posttextarea").textContent.length;
		console.log(document.getElementById("posttextarea").selectionStart); 
	}
}
//function is called when thread is clicked on, sets the open_thread variable to the id of the element that called the function then calls the populate function again
function test2(event) {
	opened_thread = event.target.getAttribute("id")
	console.log(opened_thread);
	populate_thread_list();
}

async function createNewThread() {
	threadtitle=window.prompt("Title of thread");
	icon=window.prompt("give an icon");
	firstpost=window.prompt("text for first post");
	const data = {user: logged_in_user, thread_title: threadtitle, icon: icon, text: firstpost}
	console.log(logged_in_user);
	console.log(data);
	const response = await fetch("http://localhost:7777/api/threads", {
      
	  method: "POST", // or 'PUT'
      headers: {
        "Content-Type": "application/json",
		
      },
      body: JSON.stringify(data),
	 
    });
	if (response.ok) {
    const result = await response.json();
    console.log("Success:", result);
	}
	
	else if (!response.ok) {
		console.log("fail");
	}
}

async function deleteThread () {
	let deletethreaduser = {user: logged_in_user}
	const response = await fetch("http://localhost:7777/api/threads/" + opened_thread, {
      method: "DELETE", // or 'PUT'
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(deletethreaduser),
    });
	
    opened_thread = "none";
	populate_thread_list();
	
	
	
}


async function sendPost () {
	
	if (document.getElementById("posttextarea")) {
	postbyuser=document.getElementById("posttextarea").value;
	const data = {user: logged_in_user, text: postbyuser}
	const response = await fetch("http://localhost:7777/api/threads/" + opened_thread + "/posts", {
      method: "POST", // or 'PUT'
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
	if (response.ok) {
    const result = await response.json();
    console.log("Success:", result);
	}
	
	else if (!response.ok) {
		console.log("fail");
	}
	}
	populate_thread_list();
}




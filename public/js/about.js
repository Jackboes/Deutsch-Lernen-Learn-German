const wrappers = document.querySelector(".slide-wrapper");


window.addEventListener("scroll",function(){
    const scrollValue = window.scrollY;
    const noteFromMe = wrappers.offsetTop - window.innerHeight + 100;

    if(scrollValue>noteFromMe){
        wrappers.classList.add("active");
    }
    else{
        wrappers.classList.remove("active");
    }
});

const wrappersTwo = document.querySelector(".slide-wrapper-two");

window.addEventListener("scroll",function(){
    const scrollValue = window.scrollY;
    const ourGoal = wrappersTwo.offsetTop - window.innerHeight + 110;

    if(scrollValue>ourGoal){
        wrappersTwo.classList.add("active");
    }
    else{
        wrappersTwo.classList.remove("active");
    }
});

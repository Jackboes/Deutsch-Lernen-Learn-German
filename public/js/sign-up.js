document.querySelector(".sound-button").addEventListener("click",function(){
    var loginAudio = new Audio("../Sounds/login-click-sound.mp3");
    // currentTime = 0 basically means that when the user tries to click the button multiple times rapidly again and again the sound will start from the begining.
    loginAudio.currentTime = 0 
    loginAudio.play();
});

var validPassword = document.querySelector(".form-control-two");
var checkColor = document.getElementById("passwordHelpBlock");

validPassword.addEventListener("blur",function(){
    if(validPassword.value.length >= 8 && validPassword.value.length <= 20){
        checkColor.style.color = "#28A745";
        
    }
    else{
        checkColor.style.color = "#DC3545";
        alert("Invalid enter");
        
    }
});


var confirmPass = document.querySelector(".form-control-three");

confirmPass.addEventListener("blur",function(){
     if(confirmPass.value === ""){
        // We basically did this so that we could empty the confirm box firts and then we go into the confirm box to type
        // Reason being that if we do not, even if i ahve not enter the confirm box the code will execute the else statement without even me typing anything in the box.
        return;
    }

    else if(validPassword.value !== confirmPass.value){
        alert("Invaild enter");
    }

    else{
        alert("valid enter");
    }
});


const checkPass = document.querySelector(".checkPass");
const setPassValue = document.querySelector(".set-pass-value");
const confirmPassValue = document.querySelector(".confirm-pass-value");

checkPass.addEventListener("click",function(){
    if(checkPass.checked){
        setPassValue.setAttribute("type","text");
        confirmPassValue.setAttribute("type","text");
    }
    else{
        setPassValue.setAttribute("type","password");
        confirmPassValue.setAttribute("type","password");
    }
});



const imageStyle = document.querySelector(".image-style");

imageStyle.addEventListener("load",function(){
    imageStyle.classList.add("active");
});


const cardAnime = document.querySelector(".card-anime");

cardAnime.addEventListener("load",function(){
    cardAnime.classList.add("active");
});

// const textStyle = document.querySelector(".style-text");

// textStyle.addEventListener("load",function(){
//     textStyle.classList.add("active");
// });

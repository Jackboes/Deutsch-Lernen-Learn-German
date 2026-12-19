const cardWord = document.getElementById("card-word");
const textSpace = document.getElementById("source");

textSpace.addEventListener("input",function(){
    let charCount = this.value
    cardWord.textContent = charCount.length + "/2000";
    charCount.trim();


    let wordList = charCount.split(/\s/);

    // Remove spaces from between words 
    let words = wordList.filter(function (element) {
        return element != "";
    });

    if(charCount.length === 2000){
        alert("Word limit reached");
    }
    
    
});




document.querySelector(".translation-button").addEventListener("click",async()=>{
    const sourceText = document.getElementById("source").value;

    const result = await fetch("/translator",{
        method: "POST",
        headers: {
            'Content-Type': "application/json" 
        },

        body: JSON.stringify({
            text: sourceText
        })

       
    });

    const translationData = await result.json();
    document.getElementById("target").value = translationData.translation;

});






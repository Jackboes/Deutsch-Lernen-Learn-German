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


let a = document.getElementById("from");
let b = document.getElementById("to");
let fromCode = document.getElementById("from-code");
let toCode = document.getElementById("to-code");
let source = document.getElementById("source");
let target = document.getElementById("target");
const fromLabel = document.getElementById("from-label");
const toLabel = document.getElementById("to-label");
const swapButton = document.querySelector(".button-swap");

swapButton.addEventListener("click",function(){
    const temp = a.value;
    a.value = b.value;
    b.value = temp;

    const tempCode = fromCode.textContent;
    fromCode.textContent = toCode.textContent;
    toCode.textContent = tempCode;
    // So if the element is in <span> / <div> / <p> then in that case we use the .textContent to select its value
    // So if the element is in <input> / <select> /  then in that case we use the .value to select its value

    const tempTextArea = source.value;
    source.value = target.value;
    target.value = tempTextArea;

    const tempPlaceholder = source.placeholder;
    source.placeholder = target.placeholder;
    target.placeholder = tempPlaceholder;

    const tempLabel = fromLabel.textContent;
    fromLabel.textContent = toLabel.textContent;
    toLabel.textContent = tempLabel;
});





document.querySelector(".translation-button").addEventListener("click",async()=>{
    const sourceText = document.getElementById("source").value;
    const targetLanguage = document.getElementById("to").value;

    const result = await fetch("/translator",{
        method: "POST",
        headers: {
            'Content-Type': "application/json" 
        },

        body: JSON.stringify({
            text: sourceText,
            targetLanguage: targetLanguage
        })

       
    });

    const translationData = await result.json();
    document.getElementById("target").value = translationData.translation;

});






/*
TODO:
take average of last leftmost position and last rightmost position
generate rand hex string of 96, 224, or, 512
show final number in decimal
validate binary and hex 
*/

window.onload = function () {
    // document.getElementById("program").focus();
  }
  
  const allTM = document.getElementById("allTM");
  let mainMachine; //the main machine
  let globalAbove; //the program on the top
  let globalBelow; //the program on the bottom
  const STEPS = 1024; //Halt after this many steps
  const SPEED = 50; //smaller is faster
  
  class State {
    constructor(writeBlank=null,moveBlank=null,gotoBlank=null,
                write0=null,move0=null,goto0=null,
                write1=null,move1=null,goto1=null,
                writeLeft=null,moveLeft=null,gotoLeft=null
               ) {
      this.wBlank = writeBlank;
      this.mBlank = moveBlank;
      this.gBlank = gotoBlank;
      this.w0 = write0;
      this.m0 = move0;
      this.g0 = goto0;
      this.w1 = write1;
      this.m1 = move1;
      this.g1 = goto1;
      //what machine does if all the way left
      this.wLeft = writeLeft;
      this.mLeft = moveLeft;
      this.gLeft = gotoLeft;
    }
  }
  
  class Machine {
    constructor(decodedProgram, stateInstructionSize) {
      this.tape = ['_','_','_','_','_','_'];
      this.head = 0
      this.states = {};
      this.leftmost = [...this.tape];
      this.leftCount = 0;
      this.rightmost = [...this.tape];
      this.hasCompleted = false;
      //create a start state
      this.currentState = new State(
        decodedProgram.charAt(0),
        decodedProgram.charAt(1),
        decodedProgram.substring(2, 2+stateInstructionSize),
        decodedProgram.charAt(2+stateInstructionSize),
        decodedProgram.charAt(2+stateInstructionSize+1),
        decodedProgram.substring(2+stateInstructionSize+2, 2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(2+stateInstructionSize+2+stateInstructionSize+1),
      decodedProgram.substring(2+stateInstructionSize+2+stateInstructionSize+2,
                               2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize+1),
      decodedProgram.substring(2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize+2,
                               2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize)
      );
      let stateName = "0".repeat(stateInstructionSize);
      this.states[stateName] = this.currentState;
      let currentChar = 2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize;
      for (let i = currentChar; i < decodedProgram.length; i+=3*(2+stateInstructionSize)) {
        //create states starting with 001 (or 1 or 0000000001)
        stateName = addOne(stateName);
        if (stateName == "DONE") {
          break;
        }
        this.states[stateName] = new State(
          decodedProgram.charAt(i),
          decodedProgram.charAt(i+1),
          decodedProgram.substring(i+2, i+2+stateInstructionSize),
        decodedProgram.charAt(i+2+stateInstructionSize),
        decodedProgram.charAt(i+2+stateInstructionSize+1),
        decodedProgram.substring(i+2+stateInstructionSize+2, i+2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(i+2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(i+2+stateInstructionSize+2+stateInstructionSize+1),
      decodedProgram.substring(i+2+stateInstructionSize+2+stateInstructionSize+2, i+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize),
          decodedProgram.charAt(i+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize),
        decodedProgram.charAt(i+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize+1),
      decodedProgram.substring(i+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize+2, i+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize+2+stateInstructionSize)
        );
        //stop when either i is out of range, or state 111 is created
      }
    }
    step() {
      
      if (this.head > this.tape.length-5) {
        this.tape.push.apply(this.tape, ['_','_','_','_','_']);
      }
      if (this.tape[this.head] == 'X') {
        return;
      }
      let left = false;
      if (this.currentState === undefined) {
        while (this.tape[this.head] != '_') {
          this.head++;
          if (this.head > this.rightmost.length-1) {
            this.rightmost = [...this.tape];
          }
        }
        this.tape[this.head] = 'X';
        return;
      }
      let currentSymbol = this.tape[this.head];
      //console.log(currentSymbol);
      if (currentSymbol == '0') {
        this.tape[this.head] = this.currentState.w0;
        if (this.currentState.m0 == '0' || this.currentState.m0 == '') { //this creates a slight bias for moving right
          this.head++;
          if (this.head > this.rightmost.length-1) {
            this.rightmost = [...this.tape];
          }
        } else if (this.currentState.m0 == '1') {
          if (this.head > 0) {
            this.head--;
          } else {
            left = true;
          }
        }
        this.currentState = this.states[this.currentState.g0];
      } else if (currentSymbol == '1') {
        this.tape[this.head] = this.currentState.w1;
        if (this.currentState.m1 == '0' || this.currentState.m1 == '') {
          this.head++;
          if (this.head > this.rightmost.length-1) {
            this.rightmost = [...this.tape];
          }
        } else if (this.currentState.m1 == '1') {
          if (this.head > 0) {
            this.head--;
          } else {
            left = true;
          }
        }
        this.currentState = this.states[this.currentState.g1];
      } else if (currentSymbol == '_') {
        this.tape[this.head] = this.currentState.wBlank;
        if (this.currentState.mBlank == '0' || this.currentState.mBlank == '') {
          this.head++;
          if (this.head > this.rightmost.length-1) {
            this.rightmost = [...this.tape];
          }
        } else if (this.currentState.mBlank == '1') {
          if (this.head > 0) {
            this.head--;
          }
        }
        this.currentState = this.states[this.currentState.gBlank];
      }
      if (left) {
        this.leftCount += 1;
        left = false;
        if (this.currentState.mLeft == 0) {
          this.head++;
          if (this.head > this.rightmost.length-1) { //probably useless
            this.rightmost = [...this.tape];
          }
        }
        this.leftmost = [...this.tape];
        //console.log(this.leftmost);
        this.tape[this.head] = this.currentState.wLeft;
        this.currentState = this.states[this.currentState.gLeft];
      }
    }
    
    
    
    
    
    //loop the machine
    machineLoop(outputElem) {
      if (!this.isRunning) return;
  
      this.timeoutId = setTimeout(() => {
        this.step();
        let output = this.tape.join('').replaceAll('_', '');
        output = output.replaceAll('X', '000…');
  
        if (this.i >= STEPS-1 && !this.hasCompleted) 
        {
          if (this.leftCount > 2) {
            /*
            console.log("Averaging...");
            console.log(this.rightmost);
            console.log(this.leftmost);
            output = averageBinaryReal(this.leftmost, this.rightmost);*/
          }
          if (outputElem.innerText.endsWith('…')) {
            //do nothing
          } else {
            outputElem.innerText = `0.${output}…`;
          }
          this.hasCompleted = true;
        } else {
          outputElem.innerText = `0.${output}`;
        }
  
        this.i++;
        if (this.i < STEPS && this.isRunning) {
          this.machineLoop(outputElem);
        }
      }, SPEED);
    }
  
    restartLoop(outputElem) {
      this.stopLoop();
      this.i = 1;
      this.startLoop(outputElem);
    }
  
    startLoop(outputElem) {
      if (!this.isRunning) {
        this.isRunning = true;
        this.machineLoop(outputElem);
      }
    }
  
    stopLoop() {
      this.isRunning = false;
      if (this.timeoutId) {
        clearTimeout(this.timeoutId);
        this.timeoutId = null;
      }
    }
  }
  
  function averageBinaryReal(arr1, arr2) {
      // Filter out underscores
      let bin1 = arr1.filter(char => char === '0' || char === '1').map(Number);
      let bin2 = arr2.filter(char => char === '0' || char === '1').map(Number);
      
      // Add trailing zeros to match lengths
      const maxLen = Math.max(bin1.length, bin2.length);
      while (bin1.length < maxLen) bin1.push(0);
      while (bin2.length < maxLen) bin2.push(0);
  
      // Compute the sum bit by bit
      let carry = 0;
      const result = [];
      for (let i = maxLen - 1; i >= 0; i--) {
          const bitSum = bin1[i] + bin2[i] + carry;
          result.unshift((bitSum >> 1)); // Store the average bit (divide by 2)
          carry = bitSum & 1;           // Carry is the remainder
      }
  
      // If there's leftover carry for fractional real numbers, append it
      if (carry) result.unshift(carry);
  
      // Convert the result array to a binary string
      return result.join('');
  }
  
  function checkLength(n, len) {
    let numStates = Math.pow(2,n);
    let totalLength = 4 * numStates * (2 + n);
    return (totalLength >= len);
  }
  function getStateInstructionSize(len) {
    //return Math.ceil(3*2^len*(2+len));
    let n = 1;
    while (!checkLength(n, len)) {
      n += 1;
    }
    return n;
  }
  
  function run() {
    //delete and recreate allTM
    if (mainMachine !== undefined) {
      mainMachine.stopLoop();
    }
    let allTM = document.getElementById("allTM");
    child = allTM.firstChild;
    while (child) {
      const nextChild = child.nextSibling; // Store the next sibling before potentially removing the current child
      if (child.id !== "i") {
        allTM.removeChild(child);
      }
      child = nextChild;
    }
    
    const programInput = document.getElementById("program").value;
    const format = document.querySelector('input[name="input_format"]:checked').value;
  
    let decodedProgram;
    if (format === "binary") {
      decodedProgram = parseBinary(programInput);
    } else if (format === "hex") {
      decodedProgram = parseHex(programInput);
    } else if (format === "ascii") {
      decodedProgram = parseASCII(programInput);
    }
  
    //first 3 bits tells you what to do when you see 0
    //  1st bit rewrite
    //  2nd bit move
    //  3rd bit first bit of state label
    //    how do we determine how big the state label is?
    //      18 is a non halting machine so is 48. So, greater than 18 we need 2 state bits. Greater than 48 we need 3 state bits, and so on.
    //      Extra bits can determine halt state.
    //      Extra bits are length % 3, 4, 5 etc. depending on size of the state instruction
    var len = decodedProgram.length;
    var stateInstructionSize = getStateInstructionSize(len);
  
    mainMachine = new Machine(decodedProgram, stateInstructionSize);
    // console.log(mainMachine);
    // possible approach: run 4 machines to get a 4-bit digit?
  
    document.getElementById("display_program").innerText = `${decodedProgram}`;
    outputElem = document.getElementById("output");
    mainMachine.restartLoop(outputElem);
    
    //as above; so below.
    let below = loadBelow(decodedProgram);
    let above = loadAbove(decodedProgram);
    globalBelow = loadBelow(below);
    globalAbove = loadAbove(above);
    allTM.scrollTo(0, allTM.scrollHeight);
  }
  function loadBelow(decodedProgram) {
    
    //create the next program above and below
    let nextProgram = addOne(decodedProgram);
  
    var nextInstructionSize = getStateInstructionSize(nextProgram.length);
    
    //const allTM = document.getElementById("allTM");
    const next = document.createElement("div");
    next.setAttribute("id","i-"+nextProgram);
    const programLabel = document.createElement("p");
    programLabel.innerText = "Program:";
    const displayProgram = document.createElement("div");
    displayProgram.setAttribute("id","display_program-"+nextProgram);
    displayProgram.innerText = nextProgram;
    const outputLabel = document.createElement("p");
    outputLabel.innerText = "Output:";
    const displayOutput = document.createElement("div");
    displayOutput.setAttribute("id","output"+nextProgram);
    
    next.appendChild(programLabel);
    next.appendChild(displayProgram);
    next.appendChild(outputLabel);
    next.appendChild(displayOutput);
    allTM.appendChild(next);
    
    var M = new Machine(nextProgram, nextInstructionSize);
    M.restartLoop(displayOutput);
    
    return nextProgram;
  }
  function loadAbove(decodedProgram) {
    let prevProgram = subOne(decodedProgram);
    if (prevProgram === "") {
      return; //don't go negative bro
    }
    
    var prevInstructionSize = getStateInstructionSize(prevProgram.length);
    
    //const allTM = document.getElementById("allTM");
    const prev = document.createElement("div");
    prev.setAttribute("id","i-"+prevProgram);
    const programLabel2 = document.createElement("p");
    programLabel2.innerText = "Program:";
    const displayProgram2 = document.createElement("div");
    displayProgram2.setAttribute("id","display_program-"+prevProgram);
    displayProgram2.innerText = prevProgram;
    const outputLabel2 = document.createElement("p");
    outputLabel2.innerText = "Output:";
    const displayOutput2 = document.createElement("div");
    displayOutput2.setAttribute("id","output"+prevProgram);
    
    prev.appendChild(programLabel2);
    prev.appendChild(displayProgram2);
    prev.appendChild(outputLabel2);
    prev.appendChild(displayOutput2);
    allTM.prepend(prev);
    
    var M2 = new Machine(prevProgram, prevInstructionSize);
    M2.restartLoop(displayOutput2);
    return prevProgram;
  }
  
  function parseBinary(binaryString) {
    return binaryString;
  }
  
  function parseHex(hexString) {
      // Remove '0x' prefix if present
      let hex = hexString.replace('0x', '');
      
      // Convert each hex digit to 4 binary digits
      let binary = '';
      for (let i = 0; i < hex.length; i++) {
          // Convert hex digit to decimal, then to binary
          let binDigit = parseInt(hex[i], 16).toString(2);
          // Pad with zeros to ensure each hex digit converts to 4 binary digits
          binDigit = binDigit.padStart(4, '0');
          binary += binDigit;
      }
      return binary;
  }
  
  function parseASCII(asciiString) {
    return asciiString.split('')
      .map(char => char.charCodeAt(0).toString(2).padStart(8, '0'))
      .join('');
  }
  
  function addOne(a, b="1") {
    let sum = "";
    let carry = 0;
    let i = a.length - 1;
    let j = b.length - 1;
  
    while (i >= 0 || j >= 0 || carry) {
      let digitA = i >= 0 ? parseInt(a[i--]) : 0;
      let digitB = j >= 0 ? parseInt(b[j--]) : 0;
  
      let currentSum = digitA + digitB + carry;
      sum = (currentSum % 2) + sum;
      carry = Math.floor(currentSum / 2);
    }
  
    if (sum.length > a.length) {
      return '0'.repeat(a.length + 1);
    }
    return sum;
  }
  
  function subOne(binaryStr) {
      if (binaryStr === "0" || binaryStr === "" || binaryStr == undefined) return ""; // The lexicographical predecessor of "0" is an empty string.
    
      if (new Set(binaryStr).size === 1 && binaryStr[0] === '0') {
        return '1'.repeat(binaryStr.length - 1);
      }
    let binaryArray = binaryStr.split(''); // Convert string to array
    let i = binaryArray.length - 1;
    
    while (i >= 0) {
      let digit = parseInt(binaryArray[i]);
      if (digit === 1) {
        binaryArray[i] = '0';
        break;
      } else {
        binaryArray[i] = '1';
      }
      i--;
    }
    
    return binaryArray.join(''); // Convert array back to string
  }
  
  allTM.onscroll = function(ev) {
      if (allTM.scrollTop >= (allTM.scrollHeight - allTM.offsetHeight)-5) {
          globalBelow = loadBelow(globalBelow);
          globalBelow = loadBelow(globalBelow);
          globalBelow = loadBelow(globalBelow);
      }
      if (allTM.scrollTop <= 0) {
        if (globalAbove !== undefined) {
          globalAbove = loadAbove(globalAbove);
          globalAbove = loadAbove(globalAbove);
          globalAbove = loadAbove(globalAbove);
          allTM.scrollTo(0, 180);
        }
      } 
  };
  
  function generateRandomHexString(length) {
    let result = '';
    const characters = '0123456789abcdef';
  
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * 16));
    }
  
    return result;
  }
  
  function rand() {
    const input = document.getElementById("program");
    const radioButton = document.querySelector('input[name="input_format"][value="hex"]');
    radioButton.checked = true;
    const numbers = [96, 224, 512];
    const randomIndex = Math.floor(Math.random() * numbers.length);
    const randomNumber = numbers[randomIndex];
    input.value = generateRandomHexString(randomNumber);
  }
  
  run();

//board
let board;
let boardWidth = 600;
let boardHeight = 1100;
let context;

//doodler
let doodlerWidth = 68;
let doodlerHeight = 68;
let doodlerX = boardWidth/2 - doodlerWidth/2;
let doodlerY = boardHeight*7/8 - doodlerHeight;
let doodlerRightImg;
let doodlerLeftImg;

let doodler = {
    img : null,
    x : doodlerX,
    y : doodlerY,
    width : doodlerWidth,
    height : doodlerHeight
}

//physics
let velocityX = 0;
let velocityY = 0; //doodler jump speed
let initialVelocityY = -8; //starting velocity Y
let gravity = 0.3;

//music
let bgm = new Audio("./omg.mp3");
bgm.loop = true;
bgm.volume = 0.1;

//platforms
let platformArray = [];
let platformWidth = 120;
let platformHeight = 88;
let platformImg;

let score = 0;
let maxScore = 0;
let gameOver = false;

//health packs (created for character jump boost)
let healthArray = [];
let healthWidth = 50;
let healthHeight = 50;
let healthImg;


window.onload = function() {

    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;
    context = board.getContext("2d");

    //load images
    doodlerRightImg = new Image();
    doodlerRightImg.src = "./catbbss.png";
    doodler.img = doodlerRightImg;

    doodlerRightImg.onload = function() {
        context.drawImage(doodler.img, doodler.x, doodler.y,
            doodler.width, doodler.height);
    }

    //potion health pack images
    healthImg = new Image();
    healthImg.src = "./potion.png";

    doodlerLeftImg = new Image();
    doodlerLeftImg.src = "./catttbb.png";

    platformImg = new Image();
    platformImg.src = "./platforrm.png";

    velocityY = initialVelocityY;
    placePlatforms();

    requestAnimationFrame(update);
    document.addEventListener("keydown", moveDoodler);
}


function update() {
    requestAnimationFrame(update);

    if (gameOver) {
        return;
    }

    context.clearRect(0, 0, board.width, board.height);

    //doodler
    doodler.x += velocityX;

    if (doodler.x > boardWidth) {
        doodler.x = 0;
    }
    else if (doodler.x + doodler.width < 0) {
        doodler.x = boardWidth;
    }

    velocityY += gravity;
    doodler.y += velocityY;

    if (doodler.y > board.height) {
        gameOver = true;
    }

    context.drawImage(doodler.img, doodler.x, doodler.y,
        doodler.width, doodler.height);


    //platforms
    for (let i = 0; i < platformArray.length; i++) {

        let platform = platformArray[i];

        if (velocityY < 0 && doodler.y < boardHeight*3/4) {
            platform.y -= initialVelocityY;
        }

        if (detectCollision(doodler, platform) && velocityY >= 0) {
            velocityY = initialVelocityY;
        }

        context.drawImage(platform.img, platform.x, platform.y,
            platform.width, platform.height);
    }


    //health packs
    for (let i = 0; i < healthArray.length; i++) {

        let healthPack = healthArray[i];

        //move health packs when screen scrolls
        if (velocityY < 0 && doodler.y < boardHeight*3/4) {
            healthPack.y -= initialVelocityY;
        }

        //check if doodler collects health pack
        if (detectCollision(doodler, healthPack)) {

            //give player a stronger jump
            velocityY = -12;

            //remove collected health pack
            healthArray.splice(i, 1);
            i--;

            continue;
        }

        //remove health packs that fall off screen
        if (healthPack.y > boardHeight) {
            healthArray.splice(i, 1);
            i--;
            continue;
        }

        //draw health pack
        context.drawImage(
            healthPack.img,
            healthPack.x,
            healthPack.y,
            healthPack.width,
            healthPack.height
        );
    }


    //clear platforms and add new platform
    while (platformArray.length > 0 &&
           platformArray[0].y >= boardHeight) {

        platformArray.shift();
        newPlatform();
    }


    //score
    updateScore();

    context.fillStyle = "rgb(87, 43, 83)";
    context.font = 'bold 30px "Press Start 2P", monospace';

    const scoreBox = document.getElementById("score-box");

    if (scoreBox) {
        scoreBox.textContent = score;
    }

    const gameOverBox = document.getElementById("game-over-box");

    if (gameOverBox) {
        gameOverBox.hidden = !gameOver;
    }

    if (gameOver) {
        bgm.pause();
        bgm.currentTime = 0;
    }
}


function moveDoodler(e) {

    if (bgm.paused) {
        bgm.play();
    }

    if (e.code == "ArrowRight" || e.code == "KeyD") {
        velocityX = 4;
        doodler.img = doodlerRightImg;
    }

    else if (e.code == "ArrowLeft" || e.code == "KeyA") {
        velocityX = -4;
        doodler.img = doodlerLeftImg;
    }

    else if (e.code == "Space" && gameOver) {

        //reset
        bgm.currentTime = 0;
        bgm.play();

        //reset doodler
        doodler = {
            img : doodlerRightImg,
            x : doodlerX,
            y : doodlerY,
            width : doodlerWidth,
            height : doodlerHeight
        };

        const gameOverBox = document.getElementById("game-over-box");

        if (gameOverBox) {
            gameOverBox.hidden = true;
        }

        velocityX = 0;
        velocityY = initialVelocityY;

        score = 0;
        maxScore = 0;
        gameOver = false;

        //reset platforms and health packs
        placePlatforms();
        healthArray = [];
    }
}


function placePlatforms() {

    platformArray = [];
    healthArray = [];

    //starting platforms
    let platform = {
        img : platformImg,
        x : boardWidth/2,
        y : boardHeight - 20,
        width : platformWidth,
        height : platformHeight
    };

    platformArray.push(platform);

    for (let i = 0; i < 9; i++) {

        let randomX = Math.floor(Math.random() * (boardWidth - platformWidth));

        let platform = {
            img : platformImg,
            x : randomX,
            y : boardHeight - 75*i - 300,
            width : platformWidth,
            height : platformHeight
        };

        platformArray.push(platform);
    }
}


function newPlatform() {

    let randomX = Math.floor(Math.random() * (boardWidth - platformWidth));

    let platform = {
        img : platformImg,
        x : randomX,
        y : -platformHeight,
        width : platformWidth,
        height : platformHeight
    };

    platformArray.push(platform);

    //20% chance of spawning a health pack
    if (Math.random() < 0.2) {
        healthPack();
    }
}


//creating jump boosters for character
function healthPack() {

    let randomX = Math.floor(Math.random() * (boardWidth - healthWidth));

    let healthPack = {
        img : healthImg,
        x : randomX,
        y : -healthHeight,
        width : healthWidth,
        height : healthHeight
    };

    healthArray.push(healthPack);
}


function detectCollision(a, b) {

    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}


function updateScore() {

    let points = Math.floor(50*Math.random());

    if (velocityY < 0) {
        maxScore += points;

        if (score < maxScore) {
            score = maxScore;
        }
    }

    else if (velocityY >= 0) {
        maxScore -= points;
    }
}

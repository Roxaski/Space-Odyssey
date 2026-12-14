const header = document.querySelector('header');
const articleImg = document.querySelectorAll('article img');
const lightboxImg = document.querySelector('.lightbox img');
const previousBtn = document.querySelector('.previous');
const nextBtn = document.querySelector('.next');
const articleOverlay = document.querySelector('.article-overlay');
let imgArr = [];

// keeps track of which image was clicked
let currentImg = 0;

// sets the lightbox images src and alt
function setLightboxImg() {
    const img = imgArr[currentImg];

    lightboxImg.src = img.src;
    lightboxImg.srcset = img.srcset;
    lightboxImg.alt = img.alt;
};

function openLightBox(img) {
    // updates the array to hold the value of the parent's img elements (the two side by side images)
    imgArr = Array.from(img.parentElement.children);

    document.body.classList.add('lightbox-no-scroll');

    // stores the value of the current image that was clicked on from the array
    currentImg = imgArr.indexOf(img);

    setLightboxImg();
    lightboxBtns();
    
    articleOverlay.classList.add('active');
    lightboxImg.classList.add('active');

    focusLoops(true);
};

// hides one of the lightbox buttons depending on the position of the image within the array
function lightboxBtns() {
    if(currentImg === 0) {
        previousBtn.classList.remove('active');
    } else {
        previousBtn.classList.add('active');
    };

    if(currentImg === imgArr.length - 1) {
        nextBtn.classList.remove('active');
    } else {
        nextBtn.classList.add('active');
    };
};

// disables everything inside the header and articles while the lightbox is open
function focusLoops(focused) {
    header.inert = focused;

    articleImg.forEach(img => {
        img.inert = focused;
    });
};

function closeLightbox () {
    focusLoops(false);

    document.body.classList.remove('lightbox-no-scroll');
    articleOverlay.classList.remove('active');
    lightboxImg.style.transform = '';
    lightboxImg.classList.remove('active');
    lightboxImg.removeAttribute('srcset');
    lightboxImg.removeAttribute('src');
    lightboxImg.removeAttribute('alt');
    previousBtn.classList.remove('active');
    nextBtn.classList.remove('active');

    // checks if the user has a pointer device and if so then it adds focus onto the last image that it was on
    if (window.matchMedia('(hover: hover)').matches) {
        const img = imgArr[currentImg];
        img.focus();
    };
};

articleImg.forEach(img => {
    img.addEventListener('click', () => {
        openLightBox(img);
    });
});

articleOverlay.addEventListener('click', () => {
    closeLightbox();
    return;
});

articleImg.forEach(img => {
    img.addEventListener('keydown', (e) => {
        if(e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightBox(img);
        };
    });
});

previousBtn.addEventListener('click', () => {
    currentImg--;

    setLightboxImg();
    lightboxBtns();
});

nextBtn.addEventListener('click', () => {
    currentImg++;

    setLightboxImg();
    lightboxBtns();
});

// lightbox click event listeners for keyboard
window.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && lightboxImg.classList.contains('active')) {
        closeLightbox();
    };

    if(e.key === 'ArrowLeft' && lightboxImg.classList.contains('active')) {
        if(currentImg === 0) {
            return;
        };

        currentImg--;

        setLightboxImg();
        lightboxBtns();
    } 
    else if (e.key === 'ArrowRight' && lightboxImg.classList.contains('active')) {
        if(currentImg === imgArr.length - 1) {
            return;
        };

        currentImg++;

        setLightboxImg();
        lightboxBtns();
    };
});

let screenTapStartX;
let screenTapEnd;
let multiTouch = false;

lightboxImg.addEventListener('touchstart', (e) => {
    // checks if the number of fingers on the screen is greater than one, to which it then updates the variable accordingly
    if(e.touches.length > 1) {
        multiTouch = true;
    };

    // the position of the initial tap on the screen on the X-axis
    screenTapStartX = e.touches[0].clientX;

    /*
        added passive : true to try and get better touch performance by allowing for smoother scrolling,
        as this tells the browser that preventDefault() won't be called which allows touch movements to happen faster in the code
    */
}, { passive: true });

lightboxImg.addEventListener('touchend', (e) => {
    // checks if there are any fingers on the screen and returns early
    if(e.touches.length > 0) {
        return;
    };

    /*
        checks if there's more than one finger on screen with multiTouch being true or if the image has been zoomed in,
        with a rounded out scale of 1.01 to which it then changes the variable to false and returns early
    */
    if(window.visualViewport.scale > 1.01 || multiTouch) {
        multiTouch = false;
        return;
    };

    // the position of the where the tap ended on the X-axis
    screenTapEnd = e.changedTouches[0].clientX;

    // checks if the swipe moved at least 100px to the left
    if(screenTapEnd - screenTapStartX <= -100) {
        if(currentImg === imgArr.length - 1) {
            return;
        };

        currentImg++;

        setLightboxImg();
    };

    // checks if the swipe moved at least 100px to the right
    if(screenTapEnd - screenTapStartX >= 100) {
        if(currentImg === 0) {
            return;
        };

        currentImg--;

        setLightboxImg();
    };
});
// 页面主体（如果页面中有 id="body" 的 div 则优先使用，否则用 document.body）
var boby = document.getElementById('body') || document.body;
// 播放按钮（页面中为 div.playPause）
var playPause = document.querySelector('.playPause');
var audio=document.getElementById('audio');

//唱片元素
var recordImg=document.getElementById('record-img');
//上一首下一首
var beforeMusic=document.getElementsByClassName('beforeMusic')[0];
var nextMusic =document.getElementsByClassName('nextMusic')[0];
//歌曲信息显示
var musicTitle=document.getElementsByClassName('music-title')[0];
var musicAuthor=document.getElementsByClassName('author-name')[0];
//播放时间
var playedTime = document.getElementsByClassName('played-time')[0];
var totalTime = document.getElementsByClassName('audio-time')[0];
// 进度条填充
var progressPlay = document.querySelector('.progress-play');
//播放模式
var playMode = document.getElementsByClassName('playMode')[0];
//音量
var volume = document.getElementsByClassName('volumn')[0];
var volumeTogger = document.getElementById('volumn-togger');
//获取倍速按钮（优先用 id，兼容 class）
var speed = document.getElementById('speed') || document.getElementsByClassName('speed')[0];
//歌曲名称数组
var musiceData=[
    ['用背脊唱情歌','Gareth.T/梁晋华25216950527'],
    ['我的宣言','周柏豪/梁晋华25216950527'],
    ['赛勒斯的爱','张敬轩/梁晋华25216950527']
];
var musicID=0; //当前播放歌曲ID
//初始化这些音乐
function intMusic(){
    audio.src=`./mp3/music${musicID}.mp3`;
    audio.load();
    recordImg.classList.remove('rotate-play');
    //当音乐的元数据完成加载时触发下面这个函数
    audio.onloadedmetadata=function(){
        recordImg.style.backgroundImage=`url('img/record${musicID}.jpg')`;
        boby.style.backgroundImage=`url('img/bg${musicID}.png')`;
        musicTitle.innerText=musiceData[musicID][0];
        musicAuthor.innerText=musiceData[musicID][1];
        refreshRotate();
        totalTime.innerText = formatTime(audio.duration);
        audio.currentTime=0;
    };
}
intMusic();
//初始化并自动播放音乐
function initAndPlay(){
    intMusic();
    audio.play();
    rotateRecord();
    playPause.classList.remove('icon-play');
    playPause.classList.add('icon-pause');
}   
//点击播放按钮
playPause.addEventListener('click',function(){
    if(audio.paused){
        audio.play();
        rotateRecord();
        playPause.classList.remove('icon-play');
        playPause.classList.add('icon-pause');
    }else{
        audio.pause();
        stopRotateRecord(); 
        playPause.classList.remove('icon-pause');
        playPause.classList.add('icon-play');
    }
});
//让唱片旋转起来
function rotateRecord(){
    recordImg.style.animationPlayState='running';
}
//停止旋转
function stopRotateRecord(){
    recordImg.style.animationPlayState='paused';
}
//刷新旋转角度
function refreshRotate(){
    recordImg.classList.add('rotate-play');
}

//跳转下一首
nextMusic.addEventListener('click',function(){
    musicID++;
    if(musicID > musiceData.length - 1){
        musicID=0;
    }
    initAndPlay();
});
//跳转上一首
beforeMusic.addEventListener('click',function(){
    musicID--;
    if(musicID<0){
        musicID=musiceData.length-1;
    }
    initAndPlay();
});

//时间格式化
function formatTime(value){
    value = Number(value) || 0;
    var hour = Math.floor(value / 3600);
    var minutes = Math.floor((value % 3600) / 60);
    var seconds = Math.floor(value % 60);

    if (hour > 0) {
        return `${hour.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
    }
    return `${minutes.toString().padStart(2,'0')}:${seconds.toString().padStart(2,'0')}`;
}

audio.addEventListener('timeupdate', updataProgress);
//音乐进度更新
function updataProgress(){
    playedTime.innerText=formatTime(audio.currentTime);
    var value = audio.duration ? audio.currentTime / audio.duration : 0;
    if (progressPlay && !isNaN(value)) {
        progressPlay.style.width = (value * 100) + '%';
    }
}

// 进度条点击/拖动寻址功能
(function(){
    var progressBar = document.querySelector('.progress');
    if (!progressBar) return;
    var isSeeking = false;

    function seek(e){
        var rect = progressBar.getBoundingClientRect();
        var clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX);
        var x = clientX - rect.left;
        var ratio = Math.min(Math.max(x / rect.width, 0), 1);
        if (audio.duration) audio.currentTime = ratio * audio.duration;
    }

    // 鼠标/指针事件
    progressBar.addEventListener('pointerdown', function(e){
        isSeeking = true;
        seek(e);
        progressBar.setPointerCapture(e.pointerId);
    });
    progressBar.addEventListener('pointermove', function(e){
        if (!isSeeking) return;
        seek(e);
    });
    progressBar.addEventListener('pointerup', function(e){
        isSeeking = false;
        try { progressBar.releasePointerCapture(e.pointerId); } catch (err) {}
    });
    // 触摸事件兼容
    progressBar.addEventListener('touchstart', function(e){ isSeeking = true; seek(e); }, {passive:false});
    progressBar.addEventListener('touchmove', function(e){ if(isSeeking){ seek(e); e.preventDefault(); } }, {passive:false});
    progressBar.addEventListener('touchend', function(e){ isSeeking = false; });
})();

//音乐模式
var modeId=1;
playMode.addEventListener('click',function(){
    modeId++;
    if(modeId>3){
        modeId=1;
    }
    playMode.style.backgroundImage=`url('img/mode${modeId}.png')`;
});

//音乐播放结束
audio.addEventListener('ended',function(){
    if(modeId==2){ 
        musicID=(musicID+1)%musiceData.length;
    }else if(modeId==3){ 
        var oldId=musicID;
        while(true){
            musicID=Math.floor(Math.random()*musiceData.length);
            if(musicID!=oldId) break;
        }       
    }else{
        // 单曲循环
        audio.currentTime = 0;
        audio.play();
        return;
    }
    initAndPlay();
});

var lastVolume=70; //记录上次音量
audio.volume=lastVolume/100;
//音量控制
// 绑定静音/恢复（点击小喇叭）
if (volume) volume.addEventListener('click', setVolume);
function setVolume(){
    // 如果当前已静音或音量为 0 -> 恢复到上次音量
    if (audio.muted || audio.volume === 0) {
        audio.muted = false;
        // 恢复滑块和音量为上次记录值
        volumeTogger.value = lastVolume;
        audio.volume = lastVolume / 100;
    } else {
        // 记录当前滑块音量，然后静音并把滑块置为 0
        lastVolume = volumeTogger ? Number(volumeTogger.value) : Math.round(audio.volume * 100);
        audio.muted = true;
        if (volumeTogger) volumeTogger.value = 0;
    }
    updateVolumnIcon();
}
//音量滑块变化
volumeTogger.addEventListener('input',updatevolume);
    function updatevolume(){
            const volumeValue = (volumeTogger.value || 0) / 100;
            audio.volume = volumeValue;
            if (volumeValue > 0) {
                audio.muted = false;
                // 更新上次音量记录
                lastVolume = Number(volumeTogger.value);
            }
            updateVolumnIcon();
    }
//更新音量图标函数
function updateVolumnIcon(){
    if (!volume) return;
    if (audio.muted || audio.volume === 0) {
        volume.style.backgroundImage = "url('./img/静音.png')";
    } else {
        volume.style.backgroundImage = "url('./img/音量.png')";
    }
}

//倍速
speed.addEventListener('click',function(){
    var speedText = (speed.innerText || '').trim().toLowerCase();
    if(speedText=='1.0x'){
        audio.playbackRate=1.5;
        speed.innerText='1.5x';
    }else if(speedText=='1.5x'){
        audio.playbackRate=2.0;
        speed.innerText='2.0x';
    }else if(speedText=='2.0x'){
        audio.playbackRate=0.5;
        speed.innerText='0.5x';
    }else if(speedText=='0.5x'){
        audio.playbackRate=1.0;
        speed.innerText='1.0x';
    }
});

// 播放列表：点击右下角列表图标打开，点击遮罩（页面左侧）或关闭按钮关闭
(function(){
    var listBtn = document.getElementById('list');
    if (!listBtn) return;

    function buildPlaylist(){
        var existing = document.querySelector('.playlist');
        if (existing) return existing;
        var wrap = document.createElement('div');
        wrap.className = 'playlist';

        var header = document.createElement('div');
        header.className = 'playlist-header';
        var title = document.createElement('div');
        title.className = 'title';
        title.innerText = '播放列表';
        var close = document.createElement('div');
        close.className = 'playlist-close';
        close.innerText = '✕';
        close.addEventListener('click', function(){ hidePlaylist(); });
        header.appendChild(title);
        header.appendChild(close);
        wrap.appendChild(header);

        var ul = document.createElement('ul');
        ul.className = 'playlist-list';
        musiceData.forEach(function(item, idx){
            var li = document.createElement('li');
            li.className = 'playlist-item';
            li.innerText = (idx+1) + '. ' + item[0] + ' - ' + item[1];
            li.dataset.index = idx;
            li.addEventListener('click', function(){
                musicID = Number(this.dataset.index);
                initAndPlay();
                hidePlaylist();
            });
            ul.appendChild(li);
        });
        wrap.appendChild(ul);
        document.body.appendChild(wrap);
        return wrap;
    }

    function showPlaylist(){
        var dom = buildPlaylist();
        // create overlay
        var overlay = document.querySelector('.playlist-overlay');
        if (!overlay){
            overlay = document.createElement('div');
            overlay.className = 'playlist-overlay';
            overlay.addEventListener('click', hidePlaylist);
            document.body.appendChild(overlay);
        }
        // highlight current
        var items = dom.querySelectorAll('.playlist-item');
        items.forEach(function(it){ it.classList.remove('active'); });
        if (items[musicID]) items[musicID].classList.add('active');
        dom.classList.add('show');
    }

    function hidePlaylist(){
        var dom = document.querySelector('.playlist');
        var overlay = document.querySelector('.playlist-overlay');
        if (dom) dom.classList.remove('show');
        if (overlay) overlay.remove();
    }

    listBtn.addEventListener('click', function(){
        var dom = document.querySelector('.playlist');
        if (dom && dom.classList.contains('show')) hidePlaylist();
        else showPlaylist();
    });
})();
/* ─────────────────────────────────────────────────────────────────────────────
   Site music player (shared by all 13 pages; markup lives in each page as
   #audioPlayer). Plays the PLAYLIST in order, moves to the next song when one
   ends, and loops back to the first after the last.

   Saved in localStorage 'rs-audio': { playing, time, vol, track } so music
   picks up where it left off on a full page load. A browser refresh starts
   over from song 1 (same as before the playlist).

   Exposes window._rsAP for the router (initDuck) and the site guide.
   To add a song: drop the file in audio/ and add a line to PLAYLIST.
   ───────────────────────────────────────────────────────────────────────────── */
(function(){
  var PLAYLIST = [
    { src: 'audio/me+you-peace.mp3',                          title: 'Me + You = Peace',                   artist: 'B Noize',   year: 2023 },
    { src: 'audio/poeticsid-storyline.mp3',                   title: 'Storyline',                          artist: 'PoeticSid' },
    { src: 'audio/junk-squeeze.mp3',                          title: 'Squeeze',                            artist: 'Junk' },
    { src: 'audio/leo-goat.mp3',                              title: 'Goat',                               artist: 'Leo' },
    { src: 'audio/bnoize-prayer_not_a_player_instrumental.mp3', title: 'Prayer Not a Player (Instrumental)', artist: 'B Noize' }
  ];

  var audio=document.getElementById('audioEl'),playBtn=document.getElementById('apPlayBtn'),icon=document.getElementById('apPlayIcon'),bar=document.getElementById('apBar'),timeEl=document.getElementById('apTime'),wrap=document.getElementById('apProgressWrap');
  var prevBtn=document.getElementById('apPrevBtn'),nextBtn=document.getElementById('apNextBtn');
  var ap=document.getElementById('audioPlayer'),titleEl=ap.querySelector('.ap-title'),labelEl=ap.querySelector('.ap-label');
  var DUCK=0.12,normalVol=1,idx=0;
  var PP='<polygon points="5,3 19,12 5,21"/>',PA='<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
  function fmt(s){var m=Math.floor(s/60),sec=Math.floor(s%60);return m+':'+(sec<10?'0':'')+sec;}
  function save(){try{localStorage.setItem('rs-audio',JSON.stringify({playing:!audio.paused,time:audio.currentTime,vol:normalVol,track:idx}));}catch(e){}}

  // Restore saved state (cleared on a browser refresh so music starts fresh).
  var st={};
  try{
    var _nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation'))||[];
    if(_nav[0]&&_nav[0].type==='reload'){localStorage.removeItem('rs-audio');}
    else{st=JSON.parse(localStorage.getItem('rs-audio')||'{}');}
  }catch(e){}
  normalVol=st.vol!==undefined?st.vol:1;
  audio.volume=normalVol;
  if(typeof st.track==='number'&&st.track>=0&&st.track<PLAYLIST.length)idx=st.track;

  function show(){
    var t=PLAYLIST[idx];
    titleEl.textContent=t.title;
    labelEl.textContent=t.artist+' · '+(idx+1)+' of '+PLAYLIST.length;
    if('mediaSession' in navigator&&window.MediaMetadata){
      try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:'Raymond Spellen Portfolio'});}catch(e){}
    }
  }
  // Switch songs. Calls play() right away so it still counts as the visitor's click.
  function load(i,autoplay){
    idx=(i+PLAYLIST.length)%PLAYLIST.length;
    audio.src=PLAYLIST[idx].src;
    bar.style.width='0%';timeEl.textContent='0:00';
    show();save();
    if(autoplay)return audio.play();
    return Promise.resolve();
  }
  function next(){return load(idx+1,!audio.paused);}
  function prev(){
    if(audio.currentTime>3){audio.currentTime=0;return Promise.resolve();}
    return load(idx-1,!audio.paused);
  }

  var startIdx=idx;
  audio.src=PLAYLIST[idx].src;
  show();
  audio.addEventListener('canplay',function(){if(idx!==startIdx)return;if(st.time)audio.currentTime=st.time;if(st.playing)audio.play().catch(function(){});},{once:true});
  playBtn.addEventListener('click',function(){if(audio.paused)audio.play();else audio.pause();});
  if(prevBtn)prevBtn.addEventListener('click',function(){prev().catch(function(){});});
  if(nextBtn)nextBtn.addEventListener('click',function(){next().catch(function(){});});
  audio.addEventListener('play',function(){icon.innerHTML=PA;playBtn.setAttribute('aria-label','Pause');save();});
  audio.addEventListener('pause',function(){icon.innerHTML=PP;playBtn.setAttribute('aria-label','Play');save();});
  audio.addEventListener('ended',function(){load(idx+1,true).catch(function(){});});
  audio.addEventListener('timeupdate',function(){if(!audio.duration)return;bar.style.width=(audio.currentTime/audio.duration*100)+'%';timeEl.textContent=fmt(audio.currentTime);save();});
  wrap.addEventListener('click',function(e){if(!audio.duration)return;var r=wrap.getBoundingClientRect();audio.currentTime=((e.clientX-r.left)/r.width)*audio.duration;});
  window.addEventListener('beforeunload',save);

  // Lock screen / keyboard media keys.
  if('mediaSession' in navigator){
    try{
      navigator.mediaSession.setActionHandler('play',function(){audio.play();});
      navigator.mediaSession.setActionHandler('pause',function(){audio.pause();});
      navigator.mediaSession.setActionHandler('previoustrack',function(){prev().catch(function(){});});
      navigator.mediaSession.setActionHandler('nexttrack',function(){next().catch(function(){});});
    }catch(e){}
  }

  // Vimeo ducking: music drops to 12% while a Vimeo video plays.
  function attachDuck(frs){frs.forEach(function(fr){fr.dataset.duck='1';var p=new Vimeo.Player(fr);p.on('play',function(){if(!audio.paused){normalVol=audio.volume>DUCK?audio.volume:normalVol;audio.volume=DUCK;}});p.on('pause',function(){audio.volume=normalVol;});p.on('ended',function(){audio.volume=normalVol;});});}
  function initDuck(){var frs=document.querySelectorAll('iframe[src*="vimeo"]:not([data-duck])');if(!frs.length)return;if(typeof Vimeo!=='undefined'){attachDuck(frs);}else{var s=document.createElement('script');s.src='https://player.vimeo.com/api/player.js';s.onload=function(){attachDuck(document.querySelectorAll('iframe[src*="vimeo"]:not([data-duck])'));};document.head.appendChild(s);}}

  window._rsAP={
    initDuck:initDuck,
    tracks:PLAYLIST,
    current:function(){return PLAYLIST[idx];},
    index:function(){return idx;},
    playTrack:function(i){return load(i,true);},
    next:next,
    prev:prev
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initDuck);else initDuck();

  // Minimize toggle. On phones the player always starts minimized (so it
  // shares the bottom row with the Site Guide button), and opening it there
  // isn't remembered, so the desktop preference is left alone.
  var minBtn=document.getElementById('apMinBtn');
  var phone=window.matchMedia&&window.matchMedia('(max-width:600px)');
  if((phone&&phone.matches)||localStorage.getItem('rs-audio-min')==='1')ap.classList.add('is-min');
  minBtn.addEventListener('click',function(e){
    e.stopPropagation();
    var m=ap.classList.toggle('is-min');
    if(phone&&phone.matches)return;
    if(m)localStorage.setItem('rs-audio-min','1');else localStorage.removeItem('rs-audio-min');
  });
})();

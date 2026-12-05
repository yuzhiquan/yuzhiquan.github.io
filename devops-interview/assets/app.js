(function(){
  'use strict';
  var DATA = window.DEVOPS_QUESTIONS || [];
  var KEY = 'devops116_read';
  var read = new Set();
  try { read = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch(e){}
  var hashParams = {};
  (location.hash || '').replace(/^#/, '').split('&').forEach(function(p){
    var kv = p.split('='); if(kv[0]) hashParams[kv[0]] = decodeURIComponent(kv[1] || '');
  });
  var lang = ['zh','en','both'].indexOf(hashParams.lang) >= 0 ? hashParams.lang : 'zh';
  var filter = '';
  var openId = /^Q\d{3}$/.test(hashParams.q) ? hashParams.q : null;

  var $ = function(s){ return document.querySelector(s); };
  var esc = function(s){ return String(s||'').replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };

  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(Array.from(read))); }catch(e){} }

  function renderToc(){
    var toc = $('#toc'), html = '', lastCh = '';
    DATA.forEach(function(q){
      if(filter && !match(q)) return;
      if(q.chapter !== lastCh){ html += '<div class="toc-ch">'+esc(q.chapter)+'</div>'; lastCh = q.chapter; }
      var cls = 'toc-item' + (q.id === openId ? ' active' : '') + (read.has(q.id) ? ' read' : '');
      html += '<div class="'+cls+'" data-id="'+q.id+'"><span class="qid">'+q.id+'</span><span>'+esc(
        lang === 'en' ? q.titleEn : q.titleZh)+'</span></div>';
    });
    toc.innerHTML = html || '<div class="toc-ch">无匹配题目</div>';
    Array.prototype.forEach.call(toc.querySelectorAll('.toc-item'), function(el){
      el.addEventListener('click', function(){ toggleQuestion(el.dataset.id, true); });
    });
  }

  function match(q){
    var s = (q.id+' '+q.titleZh+' '+q.titleEn+' '+q.company+' '+q.summaryZh+' '+
      q.answerZh+' '+q.answerEn).toLowerCase();
    return s.indexOf(filter.toLowerCase()) >= 0;
  }

  function titleHtml(q){
    if(lang === 'en') return '<div class="qtitle">'+esc(q.titleEn)+'</div>';
    if(lang === 'both') return '<div class="qtitle">'+esc(q.titleZh)+'</div><div class="qtitle-en">'+esc(q.titleEn)+'</div>';
    return '<div class="qtitle">'+esc(q.titleZh)+'</div><div class="qtitle-en">'+esc(q.titleEn)+'</div>';
  }

  function section(label, body, en){
    return '<div class="qsection"><div class="qsection-label'+(en?' en':'')+'">'+esc(label)+'</div>'+
      '<div class="prose">'+body+'</div></div>';
  }

  function questionHtml(q){
    var h = '';
    h += '<div class="qtags"><span class="qtag">'+esc(q.company)+'</span>'+
         '<span class="qtag diff-'+esc(q.difficulty)+'">'+esc(q.difficulty)+'</span>'+
         '<span class="qtag">'+esc(q.chapter)+'</span></div>';

    if(lang === 'zh'){
      h += section('题目概述', '<p>'+esc(q.summaryZh)+'</p>');
      h += section('中文参考答案', q.answerZh);
    } else if(lang === 'en'){
      var enQ = (q.scenarioEn ? '<div class="qsection-label en">Scenario</div><div class="prose">'+q.scenarioEn+'</div>' : '') +
                (q.taskEn ? '<div class="qsection-label en" style="margin-top:12px">Task</div><div class="prose">'+q.taskEn+'</div>' : '');
      h += '<div class="qsection">'+enQ+'</div>';
      h += section('English Answer', q.answerEn, true);
    } else {
      h += '<div class="bilingual-zh">'+section('题目概述 · 中文', '<p>'+esc(q.summaryZh)+'</p>')+'</div>';
      var enQ2 = (q.scenarioEn ? '<div class="qsection-label en">Scenario</div><div class="prose">'+q.scenarioEn+'</div>' : '') +
                 (q.taskEn ? '<div class="qsection-label en" style="margin-top:12px">Task</div><div class="prose">'+q.taskEn+'</div>' : '');
      h += '<div class="bilingual-en">'+enQ2+'</div>';
      h += '<div class="bilingual-zh">'+section('中文参考答案', q.answerZh)+'</div>';
      h += '<div class="bilingual-en">'+section('English Answer', q.answerEn, true)+'</div>';
    }

    var src = 'https://github.com/devops-interviews/devops-interview-questions';
    h += '<div class="qsource">题目来源：<a href="'+src+'" target="_blank" rel="noopener">devops-interviews/devops-interview-questions</a> · '+esc(q.id)+'</div>';
    h += '<button class="mark-read'+(read.has(q.id)?' done':'')+'" data-id="'+q.id+'">'+
         (read.has(q.id)?'✓ 已读（点击取消）':'标记已读')+'</button>';
    return h;
  }

  function renderQuestions(){
    var box = $('#questions'), html = '', shown = 0;
    DATA.forEach(function(q){
      if(filter && !match(q)) return;
      shown++;
      var isOpen = q.id === openId;
      html += '<article class="qcard'+(isOpen?' open':'')+'" id="q-'+q.id+'" data-id="'+q.id+'">'+
        '<div class="qhead" data-id="'+q.id+'">'+
          '<span class="qnum">'+q.id+'</span>'+
          '<div class="qhead-main">'+titleHtml(q)+
            '<div class="qtags"><span class="qtag">'+esc(q.company)+'</span>'+
            '<span class="qtag diff-'+esc(q.difficulty)+'">'+esc(q.difficulty)+'</span>'+
            '<span class="qtag">'+esc(q.chapter)+'</span></div>'+
          '</div><span class="qchevron">›</span>'+
        '</div><div class="qbody">'+(isOpen?questionHtml(q):'')+'</div></article>';
    });
    box.innerHTML = html || '<p style="padding:30px 0;color:var(--muted)">没有匹配的题目。</p>';
    Array.prototype.forEach.call(box.querySelectorAll('.qhead'), function(el){
      el.addEventListener('click', function(){ toggleQuestion(el.dataset.id, false); });
    });
    Array.prototype.forEach.call(box.querySelectorAll('.mark-read'), function(btn){
      btn.addEventListener('click', function(e){
        e.stopPropagation();
        var id = btn.dataset.id;
        if(read.has(id)){ read.delete(id); } else { read.add(id); }
        save(); updateProgress(); renderToc();
        btn.classList.toggle('done', read.has(id));
        btn.textContent = read.has(id) ? '✓ 已读（点击取消）' : '标记已读';
      });
    });
    if(shown === 0) $('#progress-text').textContent = '0 / 0';
  }

  function toggleQuestion(id, scroll){
    var card = document.getElementById('q-'+id);
    if(!card) return;
    if(openId === id){
      card.classList.remove('open'); card.querySelector('.qbody').innerHTML = ''; openId = null;
    } else {
      var prev = openId && document.getElementById('q-'+openId);
      if(prev){ prev.classList.remove('open'); prev.querySelector('.qbody').innerHTML = ''; }
      openId = id;
      card.classList.add('open');
      card.querySelector('.qbody').innerHTML = questionHtml(DATA.filter(function(q){return q.id===id;})[0]);
      Array.prototype.forEach.call(card.querySelectorAll('.mark-read'), function(btn){
        btn.addEventListener('click', function(e){
          e.stopPropagation();
          if(read.has(id)){ read.delete(id); } else { read.add(id); }
          save(); updateProgress(); renderToc();
          btn.classList.toggle('done', read.has(id));
          btn.textContent = read.has(id) ? '✓ 已读（点击取消）' : '标记已读';
        });
      });
      if(scroll) card.scrollIntoView({behavior:'smooth', block:'start'});
    }
    renderToc();
  }

  function updateProgress(){
    $('#progress-text').textContent = read.size + ' / ' + DATA.length;
    $('#progress-fill').style.width = (read.size / DATA.length * 100) + '%';
    $('#progress-top-fill').style.width = (read.size / DATA.length * 100) + '%';
  }

  function syncLangButtons(){
    Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function(b){
      b.classList.toggle('active', b.dataset.lang === lang); });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function(btn){
    btn.addEventListener('click', function(){
      lang = btn.dataset.lang;
      syncLangButtons(); renderToc(); renderQuestions();
    });
  });

  $('#search').addEventListener('input', function(e){ filter = e.target.value.trim(); renderToc(); renderQuestions(); });
  $('#reset-progress').addEventListener('click', function(){
    if(!window.confirm('确定清除所有已读标记？')) return;
    read.clear(); save(); updateProgress(); renderToc(); renderQuestions();
  });

  document.addEventListener('keydown', function(e){
    if(e.target.tagName === 'INPUT') return;
    if(e.key === '/'){ e.preventDefault(); $('#search').focus(); }
    if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault();
      var ids = DATA.filter(function(q){ return !filter || match(q); }).map(function(q){return q.id;});
      var i = ids.indexOf(openId);
      var next = e.key === 'ArrowDown' ? Math.min(i+1, ids.length-1) : Math.max(i-1, 0);
      if(ids[next]) toggleQuestion(ids[next], true);
    }
  });

  window.addEventListener('scroll', function(){
    var h = document.documentElement;
    var p = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
    $('#progress-top-fill').style.width = p + '%';
  }, {passive:true});

  syncLangButtons();
  renderToc(); renderQuestions(); updateProgress();
  if(openId){
    var card = document.getElementById('q-'+openId);
    if(card){
      card.querySelector('.qbody').innerHTML = questionHtml(DATA.filter(function(q){return q.id===openId;})[0]);
      Array.prototype.forEach.call(card.querySelectorAll('.mark-read'), function(btn){
        btn.addEventListener('click', function(e){
          e.stopPropagation();
          if(read.has(openId)){ read.delete(openId); } else { read.add(openId); }
          save(); updateProgress(); renderToc();
          btn.classList.toggle('done', read.has(openId));
          btn.textContent = read.has(openId) ? '✓ 已读（点击取消）' : '标记已读';
        });
      });
      setTimeout(function(){ card.scrollIntoView({behavior:'auto', block:'start'}); }, 50);
    }
  }
})();

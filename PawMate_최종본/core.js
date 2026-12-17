'use strict';
  const examples = {
    cat: '내일 오후 6시에 성북구 안암동에서 고양이 모모의 사료와 물을 챙겨줄 분을 찾아요. 모모는 낯선 사람을 무서워해요. 예산은 2만원이고 사진도 보내주세요.',
    dog: '모레 오후 3시에 성북구 종암동에서 강아지 코코를 30분 동안 산책시켜 줄 분을 구합니다. 예산은 15000원입니다.',
    urgent: '오늘 저녁 7시에 성북구 길음동에서 강아지 보리에게 사료를 주고 한 시간 정도 돌봐줄 분이 급하게 필요해요. 예산은 25000원입니다.'
  };
  const sitters = [
    {id:'minji',name:'김민지',initial:'민',avatar:1,petTypes:['cat'],services:['visit','feed'],area:'성북구',near:'안암동',distance:1.2,price:18000,years:5,rating:4.9,completed:62,tags:['shy','photo','medication'],bio:'고양이의 성향을 먼저 살피고 천천히 교감하는 돌봄을 중요하게 생각합니다. 급식과 기본 생활 돌봄을 중심으로 활동합니다.'},
    {id:'junho',name:'이준호',initial:'준',avatar:2,petTypes:['dog'],services:['walk','visit','feed'],area:'성북구',near:'종암동',distance:2.3,price:15000,years:4,rating:4.7,completed:38,tags:['walk','photo'],bio:'반려견 산책과 일상적인 돌봄을 주로 맡습니다. 산책 전후 컨디션을 확인하고 보호자의 요청을 기록합니다.'},
    {id:'seoyeon',name:'박서연',initial:'서',avatar:3,petTypes:['cat','dog','rabbit'],services:['visit','feed','walk'],area:'성북구',near:'정릉동',distance:1.8,price:20000,years:3,rating:4.8,completed:41,tags:['shy','photo'],bio:'고양이와 강아지의 일상 돌봄 경험이 있습니다. 사진과 짧은 기록을 남기는 것을 선호합니다.'},
    {id:'jiho',name:'최지호',initial:'지',avatar:4,petTypes:['dog'],services:['walk','visit','feed'],area:'성북구',near:'길음동',distance:2.9,price:22000,years:7,rating:4.9,completed:88,tags:['walk','medication','photo'],bio:'소형견부터 중형견까지 산책 경험이 있습니다. 요청된 산책 시간과 유의사항을 꼼꼼하게 확인합니다.'},
    {id:'yujin',name:'한유진',initial:'유',avatar:2,petTypes:['cat','dog'],services:['visit','feed'],area:'성북구',near:'보문동',distance:2.0,price:17000,years:2,rating:4.6,completed:24,tags:['shy','photo'],bio:'식사와 물 교체, 생활 공간 점검을 중심으로 돌봄을 진행합니다. 낯을 가리는 반려동물에게 차분히 다가갑니다.'}
  ];

  function esc(value) {return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function money(value) {return Number(value || 0).toLocaleString('ko-KR')+'원';}
  function dateOf(offset=0) {let d=new Date();d.setDate(d.getDate()+offset);return localYMD(d);}
  function localYMD(d) {return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
  function readableDate(value) {if(!value)return '날짜 미지정';const d=value.split('-');return d.length===3?`${Number(d[1])}월 ${Number(d[2])}일`:value;}
  function showToast(message) {const el=$('#toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3300);}
  function petLabel(t) {return ({cat:'고양이',dog:'강아지',rabbit:'토끼',other:'기타'})[t] || '반려동물';}
  function serviceLabel(t) {return ({visit:'방문 돌봄',feed:'급식 및 물 교체',walk:'산책',other:'기타 돌봄'})[t] || '서비스 미지정';}
  function bookingLabel(t) {return ({matched:'매칭 완료',ongoing:'돌봄 진행 중',finished:'돌봄 완료',cancelled:'예약 취소'})[t] || '기록';}
  function petType(text) {
    if(/고양이|반려묘|냥이|猫/.test(text))return 'cat';
    if(/강아지|반려견|댕댕|狗/.test(text))return 'dog';
    if(/토끼/.test(text))return 'rabbit';
    return '';
  }
  function getDate(text) {
    const iso=text.match(/\b(\d{4}-\d{2}-\d{2})\b/); if(iso&&validDate(iso[1]))return iso[1];
    if(/모레/.test(text)) return dateOf(2);
    if(/내일/.test(text)) return dateOf(1);
    if(/오늘|금일/.test(text)) return dateOf(0);
    const exact=text.match(/(?:(\d{4})\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
    if(exact){
      let year=exact[1]?Number(exact[1]):new Date().getFullYear();
      const month=Number(exact[2]),day=Number(exact[3]);
      const dt=new Date(year,month-1,day);
      if(dt.getFullYear()===year&&dt.getMonth()+1===month&&dt.getDate()===day){
        if(!exact[1]&&localYMD(dt)<dateOf(0))year++;
        return `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
      }
    }
    const week=text.match(/(이번\s*주|다음\s*주|이번주|다음주)?\s*(월|화|수|목|금|토|일)요일/);
    if(week){
      const days={일:0,월:1,화:2,수:3,목:4,금:5,토:6};
      const now=new Date(), target=days[week[2]];
      let offset=(target-now.getDay()+7)%7;
      if((week[1]||'').includes('다음')) offset=7-((now.getDay()+6)%7)+((target+6)%7);
      else if(!week[1]&&offset===0) offset=7;
      return dateOf(offset);
    }
    return '';
  }
  function getTime(text) {
    const plain=text.match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?=\s|$|[.,])/);
    if(plain)return `${plain[1].padStart(2,'0')}:${plain[2]}`;
    const m=text.match(/(오전|오후|아침|낮|저녁|밤|새벽)?\s*(\d{1,2})\s*시(?!간)(?:\s*(반|\d{1,2}\s*분))?/);
    if(!m)return '';
    let h=Number(m[2]);const minute=m[3]==='반'?30:parseInt(m[3]||'0',10);
    if(['오후','저녁','밤'].includes(m[1])&&h<12)h+=12;
    if(['오전','새벽'].includes(m[1])&&h===12)h=0;
    if(h>23||minute>59)return '';
    return `${String(h).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
  }
  function getBudget(text) {
    const w=text.match(/([일이삼사오육칠팔구한두세네])\s*만\s*원/); if(w)return ({일:1,이:2,삼:3,사:4,오:5,육:6,칠:7,팔:8,구:9,한:1,두:2,세:3,네:4})[w[1]]*10000;
    let m=text.match(/(\d+(?:\.\d+)?)\s*만\s*원/);
    if(m)return Math.round(Number(m[1])*10000);
    m=text.match(/(\d[\d,]*)\s*원/);
    return m?Number(m[1].replaceAll(',','')):0;
  }
  function getDuration(text){
    const hour=text.match(/(\d{1,2})\s*시간/); const one=/한\s*시간/.test(text)?60:0;
    const mins=text.match(/(\d{1,3})\s*분/);
    // Only explicit duration is extracted; exact clock time is handled separately.
    const minuteIsClock=mins && /시\s*$/.test(text.slice(Math.max(0,mins.index-5),mins.index));
    const result=(hour?Number(hour[1])*60:one)+(mins&&!minuteIsClock?Number(mins[1]):0);
    return result>0&&result<=480?result:60;
  }
  function getName(text,pet){
    const species=pet==='cat'?'(?:고양이|반려묘)':pet==='dog'?'(?:강아지|반려견)':pet==='rabbit'?'토끼':'반려동물';
    const m=text.match(new RegExp(species+'\\s+([가-힣]{1,7}?)(?=의|를|에게|가|와|이|은|는|\\s|[,.])'));
    if(!m)return '';
    if(/^(?:산책|방문|급식|밥|사료|물|돌봄|케어|종류|먹이|하루|오늘|내일|모레)$/.test(m[1]))return '';
    return m[1];
  }
  function getArea(text) {
    const districts=['성북구','강남구','마포구','서대문구','동대문구','종로구','중구','송파구','관악구'];
    const dongs=['안암동','종암동','정릉동','길음동','돈암동','보문동','동선동'];
    const district=districts.find(x=>text.includes(x));const dong=dongs.find(x=>text.includes(x));
    return [district,dong].filter(Boolean).join(' ') || (text.includes('서울')?'서울':'');
  }
  function parse(text) {
    const x=text.replace(/\s+/g,' ').trim();
    const pet=petType(x);
    let service='';
    if(/산책|워킹/.test(x))service='walk';
    else if(/밥|사료|급식|물\s*(?:교체|갈아)|먹이/.test(x))service='feed';
    else if(/돌봄|돌봐|방문|케어/.test(x))service='visit';
    const notes=[];
    if(/낯선|겁이\s*많|낯가림|무서워|예민/.test(x))notes.push('낯가림이 있어 천천히 접근해 주세요');
    if(/약|투약|복용/.test(x))notes.push('투약 여부와 방법을 확인해 주세요');
    if(/알레르기/.test(x))notes.push('알레르기 관련 주의사항을 확인해 주세요');
    if(/사진|메시지|상태.*알려/.test(x))notes.push('사진 또는 돌봄 기록을 남겨 주세요');
    if(/긴급|급하게|빨리/.test(x))notes.push('긴급 요청');
    return {raw:x,pet,petName:getName(x,pet),service,area:getArea(x),date:getDate(x),time:getTime(x),duration:getDuration(x),budget:getBudget(x),notes:notes.join(' · ')};
  }
  function option(value,label,selected){return `<option value="${esc(value)}" ${value===selected?'selected':''}>${esc(label)}</option>`;}


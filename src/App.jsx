import React, { useState, useEffect, useMemo, useRef } from 'react';

const i18n = {
  zh: {
    title: "质数年历",
    todayIs: "当前系统日期",
    primeDay: "质数日",
    primeMonth: "质数月",
    primeYear: "质数年",
    regularDay: "普通日",
    nextPrimeDate: "距离下一个质数日",
    nextPrimeMonth: "下一个质数月",
    nextPrimeYear: "下一个质数年",
    events: "未来编年史",
    todo: "本地待办",
    addTodo: "输入新任务并按回车...",
    langSwitch: "EN",
    target: "目标",
    left: "项待完成",
    noTasks: "还没有任务。",
    next: "即将到来",
    markDone: "标记完成",
    markUndone: "取消完成",
    deleteTask: "删除任务",
    previousMonth: "上一个月",
    followingMonth: "下一个月",
    dayUnit: "天",
    calendar: "质数月历",
    recentPrimes: "邻近质数",
    rouletteHint: "上下拖拽以拨动",
    past: "过去",
    future: "未来",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"]
  },
  en: {
    title: "PRIME CALENDAR",
    todayIs: "CURRENT SYSTEM DATE",
    primeDay: "PRIME DAY",
    primeMonth: "PRIME MONTH",
    primeYear: "PRIME YEAR",
    regularDay: "REGULAR DAY",
    nextPrimeDate: "TIME TO NEXT PRIME DATE",
    nextPrimeMonth: "NEXT PRIME MONTH",
    nextPrimeYear: "NEXT PRIME YEAR",
    events: "CHRONICLES",
    todo: "LOCAL TO-DO",
    addTodo: "Press Enter to add...",
    langSwitch: "中文",
    target: "TARGET",
    left: "LEFT",
    noTasks: "No tasks yet.",
    next: "NEXT",
    markDone: "Mark complete",
    markUndone: "Mark incomplete",
    deleteTask: "Delete task",
    previousMonth: "Previous month",
    followingMonth: "Next month",
    dayUnit: "d",
    calendar: "PRIME CALENDAR",
    recentPrimes: "RECENT PRIMES",
    rouletteHint: "DRAG TO SPIN",
    past: "PAST",
    future: "FUTURE",
    weekdays: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
  }
};

const isPrime = (num) => {
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
};

const toDateInt = (date) => parseInt(`${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`, 10);
const toMonthInt = (date) => parseInt(`${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}`, 10);
const toYearInt = (date) => date.getFullYear();
const INITIAL_NOW = new Date();

// --- PROCEDURAL GENERATION ALGORITHMS ---
const seededRandom = (seed) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

const generateChronicle = (dateInt, lang) => {
  const rng = seededRandom(dateInt);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  
  if (lang === 'zh') {
    const subs = ["近地轨道太空站", "深空探测器", "量子AI集群", "星际殖民舰队", "多维观测塔", "反物质开采平台", "火星先遣基站", "戴森球原型机"];
    const acts = ["成功解析", "意外捕获", "彻底摧毁", "建立链接至", "跨越", "观测到", "遭遇", "完成部署于"];
    const objs = ["质数规律坐标", "来自天鹅座的未知信号", "十一维折叠空间", "微型黑洞边缘", "人工合成虫洞", "高纯度暗物质矿脉", "失落的外星遗迹"];
    return `${pick(subs)}${pick(acts)}${pick(objs)}。`;
  } else {
    const subs = ["LEO Habitat", "Deep Space Probe", "Quantum AI Swarm", "Colonial Fleet", "Dimensional Observatory", "Antimatter Rig", "Mars Outpost", "Dyson Prototype"];
    const acts = ["successfully decoded", "unexpectedly captured", "annihilated", "established link to", "traversed", "observed", "encountered", "deployed at"];
    const objs = ["prime coordinate patterns", "unknown signals from Cygnus", "11-dimensional folded space", "a micro-black hole event horizon", "an artificial wormhole", "pure dark matter veins", "lost xenotech ruins"];
    return `${pick(subs)} ${pick(acts)} ${pick(objs)}.`;
  }
};

const getNextNPrimeDates = (startDate, n) => {
  const dates = [];
  let d = new Date(startDate);
  d.setDate(d.getDate() + 1);
  while (dates.length < n) {
    if (isPrime(toDateInt(d))) dates.push(toDateInt(d));
    d.setDate(d.getDate() + 1);
  }
  return dates;
};

// --- ROULETTE HELPERS ---
const getNextPrime = (currentInt, type) => {
  let d;
  if (type === 'day') {
    d = new Date(Math.floor(currentInt/10000), Math.floor((currentInt%10000)/100)-1, currentInt%100);
    do { d.setDate(d.getDate() + 1); } while (!isPrime(toDateInt(d)));
    return toDateInt(d);
  } else if (type === 'month') {
    d = new Date(Math.floor(currentInt/100), (currentInt%100)-1, 1);
    do { d.setMonth(d.getMonth() + 1); } while (!isPrime(toMonthInt(d)));
    return toMonthInt(d);
  } else {
    d = new Date(currentInt, 0, 1);
    do { d.setFullYear(d.getFullYear() + 1); } while (!isPrime(toYearInt(d)));
    return toYearInt(d);
  }
};

const getPrimeFocus = (currentInt, type) => isPrime(currentInt)
  ? currentInt
  : getNextPrime(currentInt, type);

const getPrevPrime = (currentInt, type) => {
  let d;
  if (type === 'day') {
    d = new Date(Math.floor(currentInt/10000), Math.floor((currentInt%10000)/100)-1, currentInt%100);
    do { d.setDate(d.getDate() - 1); } while (!isPrime(toDateInt(d)));
    return toDateInt(d);
  } else if (type === 'month') {
    d = new Date(Math.floor(currentInt/100), (currentInt%100)-1, 1);
    do { d.setMonth(d.getMonth() - 1); } while (!isPrime(toMonthInt(d)));
    return toMonthInt(d);
  } else {
    d = new Date(currentInt, 0, 1);
    do { d.setFullYear(d.getFullYear() - 1); } while (!isPrime(toYearInt(d)));
    return toYearInt(d);
  }
};

const getRouletteItems = (focusInt, type) => {
  const past = [], future = [];
  let curr = focusInt;
  for (let i=0; i<3; i++) { curr = getPrevPrime(curr, type); past.push(curr); }
  curr = focusInt;
  for (let i=0; i<3; i++) { curr = getNextPrime(curr, type); future.push(curr); }
  return { past: past.reverse(), future, focus: focusInt };
};

const getCalendarDays = (year, month) => {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      day: i,
      int: parseInt(`${year}${String(month + 1).padStart(2, '0')}${String(i).padStart(2, '0')}`, 10)
    });
  }
  return days;
};

// --- PRIME ROULETTE INTERACTION HOOK ---
const useRouletteDrag = (type, setter) => {
  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(null);

  const handleStart = (y) => {
    dragStartY.current = y;
    setIsDragging(true);
    setOffset(0);
  };

  const handleMove = (y) => {
    if (!isDragging || dragStartY.current === null) return;
    let diff = y - dragStartY.current;

    // 拖动距离超过 45px 触发一次数据拨动，并动态补偿视觉位移保持顺滑
    while (diff > 45) {
      setter(prev => getPrevPrime(prev, type));
      dragStartY.current += 45;
      diff -= 45;
    }
    while (diff < -45) {
      setter(prev => getNextPrime(prev, type));
      dragStartY.current -= 45;
      diff += 45;
    }
    setOffset(diff);
  };

  const handleEnd = () => {
    dragStartY.current = null;
    setIsDragging(false);
    setOffset(0);
  };

  return {
    events: {
      onPointerDown: (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        handleStart(e.clientY);
      },
      onPointerMove: (e) => handleMove(e.clientY),
      onPointerUp: handleEnd,
      onPointerCancel: handleEnd,
      onWheel: (e) => {
        e.preventDefault();
        if (e.deltaY > 0) setter(prev => getNextPrime(prev, type));
        else if (e.deltaY < 0) setter(prev => getPrevPrime(prev, type));
      },
    },
    style: {
      transform: `translateY(${offset}px)`,
      transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)'
    }
  };
};

export default function PrimeCalendar() {
  const [lang, setLang] = useState('zh');
  const [now, setNow] = useState(INITIAL_NOW);
  const [calendarView, setCalendarView] = useState(() => new Date(INITIAL_NOW.getFullYear(), INITIAL_NOW.getMonth(), 1));
  const [todos, setTodos] = useState(() => {
    try {
      const storedTodos = JSON.parse(localStorage.getItem('primeTodos'));
      return Array.isArray(storedTodos) ? storedTodos : [];
    }
    catch { return []; }
  });
  const [newTask, setNewTask] = useState("");
  const t = i18n[lang];

  // Roulette states
  const [rouletteDay, setRouletteDay] = useState(() => getPrimeFocus(toDateInt(INITIAL_NOW), 'day'));
  const [rouletteMonth, setRouletteMonth] = useState(() => getPrimeFocus(toMonthInt(INITIAL_NOW), 'month'));
  const [rouletteYear, setRouletteYear] = useState(() => getPrimeFocus(toYearInt(INITIAL_NOW), 'year'));

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('primeTodos', JSON.stringify(todos));
  }, [todos]);

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();
  const { todayInt, isTodayPrime, nextPrimeDate, nextPrimeMonth, nextPrimeYear, chronicles } = useMemo(() => {
    const currentDate = new Date(currentYear, currentMonth, currentDay);
    const currentInt = toDateInt(currentDate);
    const todayIsPrime = isPrime(currentInt);
    
    let nDate = new Date(currentDate);
    nDate.setDate(nDate.getDate() + 1);
    while (!isPrime(toDateInt(nDate))) nDate.setDate(nDate.getDate() + 1);
    nDate.setHours(0, 0, 0, 0);

    let nMonth = new Date(currentYear, currentMonth + 1, 1);
    while (!isPrime(toMonthInt(nMonth))) nMonth.setMonth(nMonth.getMonth() + 1);

    let nYear = new Date(currentYear + 1, 0, 1);
    while (!isPrime(toYearInt(nYear))) nYear.setFullYear(nYear.getFullYear() + 1);

    return { 
      todayInt: currentInt, 
      isTodayPrime: todayIsPrime, 
      nextPrimeDate: nDate,
      nextPrimeMonth: toMonthInt(nMonth),
      nextPrimeYear: toYearInt(nYear),
      chronicles: getNextNPrimeDates(currentDate, 20)
    };
  }, [currentYear, currentMonth, currentDay]);

  const rDayData = useMemo(() => rouletteDay ? getRouletteItems(rouletteDay, 'day') : null, [rouletteDay]);
  const rMonthData = useMemo(() => rouletteMonth ? getRouletteItems(rouletteMonth, 'month') : null, [rouletteMonth]);
  const rYearData = useMemo(() => rouletteYear ? getRouletteItems(rouletteYear, 'year') : null, [rouletteYear]);

  const dayDrag = useRouletteDrag('day', setRouletteDay);
  const monthDrag = useRouletteDrag('month', setRouletteMonth);
  const yearDrag = useRouletteDrag('year', setRouletteYear);

  const calendarDays = useMemo(() => getCalendarDays(calendarView.getFullYear(), calendarView.getMonth()), [calendarView]);

  const prevMonth = () => setCalendarView(new Date(calendarView.getFullYear(), calendarView.getMonth() - 1, 1));
  const nextMonth = () => setCalendarView(new Date(calendarView.getFullYear(), calendarView.getMonth() + 1, 1));

  const diffMs = Math.max(0, nextPrimeDate - now);
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const h = String(totalHours % 24).padStart(2, '0');
  const m = String(Math.floor((diffMs / 1000 / 60) % 60)).padStart(2, '0');
  const s = String(Math.floor((diffMs / 1000) % 60)).padStart(2, '0');

  const toggleTodo = (index) => setTodos(prev => prev.map((todo, i) => i === index ? { ...todo, done: !todo.done } : todo));

  const deleteTodo = (index) => setTodos(prev => prev.filter((_, i) => i !== index));

  const addTodo = (e) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing && newTask.trim()) {
      setTodos(prev => [{ text: newTask.trim(), done: false }, ...prev]);
      setNewTask("");
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f0] text-black font-mono selection:bg-[#9b2226] selection:text-white p-6 md:p-12">
      <header className="flex justify-between items-end border-b-2 border-black pb-4 mb-12">
        <h1 className="text-2xl md:text-4xl font-bold tracking-widest">{t.title}</h1>
        <button 
          type="button"
          onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
          className="border border-black px-4 py-1 text-sm font-bold hover:bg-black hover:text-white transition-colors"
        >
          {t.langSwitch}
        </button>
      </header>
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <section className="lg:col-span-7 flex flex-col gap-12">
          <div>
            <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">{t.todayIs}</p>
            <div className="flex flex-col items-start gap-4">
              <div className="text-7xl md:text-8xl font-bold tracking-tighter">{todayInt}</div>
              <div className={`px-4 py-2 text-sm font-bold uppercase ${isTodayPrime ? 'bg-[#9b2226] text-white' : 'bg-black text-white'}`}>
                {isTodayPrime ? t.primeDay : t.regularDay}
              </div>
            </div>
          </div>

          <hr className="border-black opacity-20" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="col-span-1 md:col-span-2">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">{t.nextPrimeDate}</p>
              <div className="text-5xl md:text-6xl font-light tracking-widest tabular-nums font-mono">
                {days}{t.dayUnit} {h}:{m}:{s}
              </div>
              <p className="text-xs mt-3 text-[#9b2226] font-bold tracking-widest">{t.target}: {toDateInt(nextPrimeDate)}</p>
            </div>
            <div className="border border-black p-4">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">{t.nextPrimeMonth}</p>
              <div className="text-3xl font-bold">{nextPrimeMonth}</div>
            </div>
            <div className="border border-black p-4">
              <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">{t.nextPrimeYear}</p>
              <div className="text-3xl font-bold">{nextPrimeYear}</div>
            </div>
          </div>

          <hr className="border-black opacity-20" />

          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold uppercase">{t.calendar}</h2>
              <div className="flex gap-2 font-bold font-mono text-sm">
                <button type="button" onClick={prevMonth} aria-label={t.previousMonth} className="px-3 py-1 border border-black hover:bg-black hover:text-white transition-colors">&lt;</button>
                <span className="flex items-center justify-center w-32 border border-black bg-white">
                  {calendarView.getFullYear()} / {String(calendarView.getMonth() + 1).padStart(2, '0')}
                </span>
                <button type="button" onClick={nextMonth} aria-label={t.followingMonth} className="px-3 py-1 border border-black hover:bg-black hover:text-white transition-colors">&gt;</button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 md:gap-2 text-center text-sm md:text-base border border-black p-2 bg-white">
              {t.weekdays.map(d => <div key={d} className="font-bold border-b-2 border-black pb-2 pt-1">{d}</div>)}
              {calendarDays.map((dayObj, i) => (
                <div 
                  key={i} 
                  className={`p-2 flex items-center justify-center min-h-[3rem] transition-colors ${
                    !dayObj ? 'bg-transparent' : 
                    isPrime(dayObj.int) ? 'bg-[#9b2226] text-white font-bold' : 
                    dayObj.int === todayInt ? 'border-2 border-black font-bold' : 
                    'text-gray-500 hover:bg-gray-100 hover:text-black cursor-pointer'
                  }`}
                >
                  {dayObj ? dayObj.day : ''}
                </div>
              ))}
            </div>
          </div>

          <hr className="border-black opacity-20" />

          <div>
            <h2 className="text-lg font-bold uppercase mb-6">{t.recentPrimes}</h2>
            <p className="text-xs uppercase tracking-widest text-[#9b2226] mb-6 animate-pulse">{t.rouletteHint}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Day Roulette */}
              <div 
                {...dayDrag.events}
                className="cursor-ns-resize select-none flex flex-col" style={{ touchAction: 'none' }}
              >
                <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4 border-b border-black pb-2 pointer-events-none">{t.primeDay}</h3>
                <div className="relative h-64 overflow-hidden border border-transparent hover:border-gray-300 transition-colors w-full">
                  <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-[#f4f4f0] to-transparent z-10 pointer-events-none"></div>
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#f4f4f0] to-transparent z-10 pointer-events-none"></div>
                  {rDayData && (
                    <ul style={dayDrag.style} className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none w-full">
                      {rDayData.past.slice().reverse().map((p,i) => <li key={'pd'+i} className="text-gray-500 opacity-30 py-1">{p}</li>)}
                      <li className="font-bold text-2xl text-[#9b2226] my-2 bg-red-50 py-2 w-full text-center border-y-2 border-[#9b2226] shadow-sm">{rDayData.focus}</li>
                      {rDayData.future.map((p,i) => <li key={'fd'+i} className="text-black opacity-30 py-1">{p}</li>)}
                    </ul>
                  )}
                </div>
              </div>

              {/* Month Roulette */}
              <div 
                {...monthDrag.events}
                className="cursor-ns-resize select-none flex flex-col" style={{ touchAction: 'none' }}
              >
                <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4 border-b border-black pb-2 pointer-events-none">{t.primeMonth}</h3>
                <div className="relative h-64 overflow-hidden border border-transparent hover:border-gray-300 transition-colors w-full">
                  <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-[#f4f4f0] to-transparent z-10 pointer-events-none"></div>
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#f4f4f0] to-transparent z-10 pointer-events-none"></div>
                  {rMonthData && (
                    <ul style={monthDrag.style} className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none w-full">
                      {rMonthData.past.slice().reverse().map((p,i) => <li key={'pm'+i} className="text-gray-500 opacity-30 py-1">{p}</li>)}
                      <li className="font-bold text-2xl text-[#9b2226] my-2 bg-red-50 py-2 w-full text-center border-y-2 border-[#9b2226] shadow-sm">{rMonthData.focus}</li>
                      {rMonthData.future.map((p,i) => <li key={'fm'+i} className="text-black opacity-30 py-1">{p}</li>)}
                    </ul>
                  )}
                </div>
              </div>

              {/* Year Roulette */}
              <div 
                {...yearDrag.events}
                className="cursor-ns-resize select-none flex flex-col" style={{ touchAction: 'none' }}
              >
                <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4 border-b border-black pb-2 pointer-events-none">{t.primeYear}</h3>
                <div className="relative h-64 overflow-hidden border border-transparent hover:border-gray-300 transition-colors w-full">
                  <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-[#f4f4f0] to-transparent z-10 pointer-events-none"></div>
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#f4f4f0] to-transparent z-10 pointer-events-none"></div>
                  {rYearData && (
                    <ul style={yearDrag.style} className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none w-full">
                      {rYearData.past.slice().reverse().map((p,i) => <li key={'py'+i} className="text-gray-500 opacity-30 py-1">{p}</li>)}
                      <li className="font-bold text-2xl text-[#9b2226] my-2 bg-red-50 py-2 w-full text-center border-y-2 border-[#9b2226] shadow-sm">{rYearData.focus}</li>
                      {rYearData.future.map((p,i) => <li key={'fy'+i} className="text-black opacity-30 py-1">{p}</li>)}
                    </ul>
                  )}
                </div>
              </div>

            </div>
            <p className="text-[10px] text-gray-400 mt-6 text-center uppercase pointer-events-none">▲ {t.past} / ▼ {t.future}</p>
          </div>

        </section>
        <aside className="lg:col-span-5 lg:border-l-2 lg:border-black lg:pl-12 flex flex-col gap-12">
          <div>
            <div className="flex justify-between items-center border-b-2 border-black pb-2 mb-4">
              <h2 className="text-lg font-bold uppercase">{t.todo}</h2>
              <span className="text-xs bg-black text-white px-2 py-0.5">{todos.filter(t => !t.done).length} LEFT</span>
            </div>
            <label htmlFor="new-task" className="sr-only">{t.addTodo}</label>
            <input 
              id="new-task"
              name="new-task"
              type="text" 
              enterKeyHint="done"
              className="w-full bg-transparent border border-black p-3 text-sm mb-4 outline-none focus:ring-2 focus:ring-[#9b2226] focus:border-transparent placeholder-gray-400"
              placeholder={t.addTodo}
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={addTodo}
            />
            <ul className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {todos.length === 0 && <p className="text-xs text-gray-400 italic">{t.noTasks}</p>}
              {todos.map((todo, idx) => (
                <li key={idx} className="flex items-start gap-3 group">
                  <button 
                    type="button"
                    onClick={() => toggleTodo(idx)}
                    aria-label={`${todo.done ? t.markUndone : t.markDone}: ${todo.text}`}
                    className={`mt-0.5 w-4 h-4 border border-black flex-shrink-0 flex items-center justify-center transition-colors ${todo.done ? 'bg-black' : 'bg-transparent hover:bg-gray-200'}`}
                  >
                    {todo.done && <span className="text-white text-[10px]">✓</span>}
                  </button>
                  <button type="button" className={`text-sm flex-1 break-all text-left cursor-pointer ${todo.done ? 'line-through text-gray-400' : 'text-black'}`} onClick={() => toggleTodo(idx)}>
                    {todo.text}
                  </button>
                  <button 
                    type="button"
                    onClick={() => deleteTodo(idx)}
                    aria-label={`${t.deleteTask}: ${todo.text}`}
                    className="opacity-0 group-hover:opacity-100 text-xs text-red-600 hover:text-red-800 transition-opacity"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 flex flex-col max-h-[800px]">
            <h2 className="text-lg font-bold border-b-2 border-black pb-2 mb-4 uppercase">{t.events}</h2>
            <ul className="space-y-6 text-sm overflow-y-auto pr-4 pb-12 custom-scrollbar">
              {chronicles.map((dateInt, idx) => (
                <li key={idx} className="flex flex-col gap-1 border-l-2 border-transparent hover:border-[#9b2226] pl-3 transition-colors">
                  <span className="font-bold text-[#9b2226] text-lg tabular-nums flex items-center gap-2">
                    {dateInt}
                    {idx === 0 && <span className="text-[10px] bg-[#9b2226] text-white px-1 py-0.5 leading-none">{t.next}</span>}
                  </span>
                  <span className="text-gray-700 leading-relaxed text-xs md:text-sm">
                    {generateChronicle(dateInt, lang)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}

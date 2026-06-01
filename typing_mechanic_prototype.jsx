import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const LETTERS = "asdfjkl;ghqwertyuiopzxcvbnm";

function makeQueue(length = 80) {
  return Array.from({ length }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)].toUpperCase());
}

const MODES = {
  car: {
    label: "Car",
    actor: "▰",
    goal: "ехать",
    good: "движение",
    bad: "теряет скорость",
  },
  bird: {
    label: "Bird",
    actor: "◆",
    goal: "лететь",
    good: "взмах",
    bad: "падает",
  },
  sisyphus: {
    label: "Sisyphus",
    actor: "●",
    goal: "катить камень",
    good: "шаг",
    bad: "откат",
  },
};

export default function TypingMechanicPrototype() {
  const [mode, setMode] = useState("bird");
  const [queue, setQueue] = useState(() => makeQueue());
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(18);
  const [energy, setEnergy] = useState(100);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [state, setState] = useState("ready");
  const [pulse, setPulse] = useState(0);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState(null);
  const lastTick = useRef(Date.now());
  const inputRef = useRef(null);

  function focusMobileInput() {
    inputRef.current?.focus();
  }

  function handleTypedKey(rawKey) {
    const key = rawKey.toUpperCase();
    if (!LETTERS.toUpperCase().includes(key) && key !== ";") return;
    if (result) return;
    if (!started) {
      setStarted(true);
      lastTick.current = Date.now();
    }

    if (key === current) {
      setIndex((i) => i + 1);
      setProgress((p) => {
        const next = Math.min(100, p + 3.4 + Math.min(combo, 20) * 0.045);
        if (next >= 100) {
          setResult("won");
          setState("успех");
        }
        return next;
      });
      setEnergy((e) => Math.min(100, e + 4.5));
      setCombo((c) => c + 1);
      setPulse((p) => p + 1);
      setState(config.good);
    } else {
      setMistakes((m) => m + 1);
      setCombo(0);
      setEnergy((e) => Math.max(0, e - 12));
      setProgress((p) => Math.max(0, p - 5));
      setState("ошибка");
    }
  }

  const current = queue[index];
  const visibleQueue = useMemo(() => queue.slice(index, index + 18), [queue, index]);
  const config = MODES[mode];

  function reset(nextMode = mode) {
    setMode(nextMode);
    setQueue(makeQueue());
    setIndex(0);
    setProgress(18);
    setEnergy(100);
    setCombo(0);
    setMistakes(0);
    setState("ready");
    setPulse(0);
    setStarted(false);
    setResult(null);
    lastTick.current = Date.now();
  }

  useEffect(() => {
    const interval = setInterval(() => {
      if (!started || result) return;
      const now = Date.now();
      const dt = Math.min(0.2, (now - lastTick.current) / 1000);
      lastTick.current = now;

      setEnergy((value) => {
        const next = Math.max(0, value - dt * 8.5);
        if (next <= 0) {
          setResult("lost");
          setState("устал / остановился");
        }
        return next;
      });

      setProgress((value) => Math.max(0, value - dt * 1.6));
    }, 80);

    return () => clearInterval(interval);
  }, [started, result]);

  useEffect(() => {
    function onKeyDown(event) {
      handleTypedKey(event.key);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, combo, config.good, result, started]);

  const keyboardRows = ["QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM"];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm mx-auto">
        <div className="rounded-[2.25rem] border border-slate-700 bg-slate-900 shadow-2xl p-3">
          <div className="rounded-[1.75rem] overflow-hidden bg-slate-100 text-slate-900 min-h-[760px] flex flex-col relative" onClick={focusMobileInput}>
            <input
              ref={inputRef}
              value=""
              onChange={(event) => {
                const value = event.target.value;
                const lastChar = value[value.length - 1];
                if (lastChar) handleTypedKey(lastChar);
                event.target.value = "";
              }}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck="false"
              inputMode="text"
              className="absolute opacity-0 pointer-events-none h-1 w-1 left-0 top-0"
              aria-label="Hidden typing input"
            />
            <div className="bg-slate-900 text-white px-4 pt-5 pb-3">
              <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
                <span>Typing Process Prototype</span>
                <button onClick={focusMobileInput} className="rounded-lg bg-slate-800 px-2 py-1 text-slate-200">{started ? "running" : "tap to type"}</button>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-3">
                <Stat label="Progress" value={`${Math.round(progress)}%`} />
                <Stat label="Energy" value={`${Math.round(energy)}%`} />
                <Stat label="Combo" value={`x${combo}`} />
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-4 bg-gradient-to-b from-slate-100 to-slate-200">
              <div className="flex gap-2">
                {Object.keys(MODES).map((id) => (
                  <Button
                    key={id}
                    size="sm"
                    variant={mode === id ? "default" : "secondary"}
                    className="rounded-xl flex-1"
                    onClick={() => reset(id)}
                  >
                    {MODES[id].label}
                  </Button>
                ))}
              </div>

              <Card className="rounded-3xl border-slate-300 shadow-sm bg-white">
                <CardContent className="p-4">
                  <div className="text-sm text-slate-500 mb-3">
                    Сцена: нужно продолжать {config.goal}. Графики почти нет — только процесс.
                  </div>

                  <div className="relative h-56 rounded-2xl bg-slate-200 overflow-hidden border border-slate-300">
                    <div className="absolute inset-x-0 bottom-10 h-1 bg-slate-400" />
                    <div className="absolute right-4 top-4 text-xs text-slate-500">goal</div>
                    <div className="absolute right-6 top-9 h-40 w-1 bg-emerald-500 rounded-full" />

                    <motion.div
                      className="absolute bottom-11 text-5xl font-black text-slate-800 select-none"
                      animate={{
                        left: `${progress}%`,
                        y: state === "ошибка" ? [0, -6, 0, -4, 0] : pulse % 2 === 0 ? 0 : -10,
                        rotate: state === "ошибка" ? [0, -8, 8, -4, 0] : 0,
                      }}
                      transition={{ duration: 0.18 }}
                    >
                      {config.actor}
                    </motion.div>

                    {mode === "sisyphus" && (
                      <motion.div
                        className="absolute bottom-11 text-4xl text-slate-600 select-none"
                        animate={{ left: `${Math.max(3, progress - 8)}%` }}
                        transition={{ duration: 0.18 }}
                      >
                        ○
                      </motion.div>
                    )}

                    {mode === "bird" && (
                      <motion.div
                        className="absolute bottom-24 text-xs text-slate-500"
                        animate={{ left: `${Math.max(4, progress - 2)}%`, opacity: [0.2, 1, 0.2] }}
                        transition={{ duration: 0.35 }}
                      >
                        flap
                      </motion.div>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-slate-500">state</span>
                    <span className="font-semibold">{state}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border-slate-300 shadow-sm bg-white">
                <CardContent className="p-4">
                  <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">letter queue</div>
                  <div className="flex gap-1 flex-wrap">
                    {visibleQueue.map((letter, i) => (
                      <motion.div
                        key={`${index}-${i}-${letter}`}
                        className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold border ${
                          i === 0
                            ? "bg-slate-900 text-white border-slate-900 scale-110"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        {letter}
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-3 text-xs text-slate-500">
                    Нажимай текущую букву. На телефоне тапни по экрану или по кнопке “tap to type”, чтобы открыть системную клавиатуру.
                  </div>
                </CardContent>
              </Card>

              <div className="mt-auto bg-slate-900 rounded-3xl p-3 shadow-inner">
                {keyboardRows.map((row, rowIndex) => (
                  <div key={row} className="flex justify-center gap-1 mb-1 last:mb-0">
                    {row.split("").map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleTypedKey(letter);
                          focusMobileInput();
                        }}
                        className={`h-9 min-w-7 px-2 rounded-lg flex items-center justify-center text-xs font-bold ${
                          current === letter
                            ? "bg-amber-300 text-slate-950"
                            : "bg-slate-700 text-slate-200"
                        }`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                ))}
                <div className="flex gap-1 mt-2">
                  <div className="h-9 w-12 rounded-lg bg-slate-700 text-slate-300 text-xs flex items-center justify-center">123</div>
                  <div className="h-9 flex-1 rounded-lg bg-slate-700 text-slate-300 text-xs flex items-center justify-center">space</div>
                  <div className="h-9 w-16 rounded-lg bg-slate-700 text-slate-300 text-xs flex items-center justify-center">enter</div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 p-3 flex gap-2">
              <Button className="flex-1 rounded-xl" onClick={() => reset()}>
                Reset
              </Button>
              <div className="flex-1 rounded-xl bg-slate-800 text-slate-300 text-sm flex items-center justify-center">
                mistakes: {mistakes}
              </div>
            </div>

            {result && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60">
                <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-2xl text-center max-w-xs">
                  <div className="text-3xl font-black mb-2">{result === "won" ? "Успех" : "Стоп"}</div>
                  <div className="text-sm text-slate-600 mb-4">
                    {result === "won"
                      ? "Механика дошла до цели. Теперь можно оценить: было ли приятно держать ритм?"
                      : "Процесс остановился. Возможно, темп слишком строгий или штраф за паузу слишком сильный."}
                  </div>
                  <Button className="rounded-xl w-full" onClick={() => reset()}>
                    Еще раз
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="text-slate-400 text-xs mt-4 leading-relaxed px-2">
          Проверяется не графика, а базовое ощущение: буква как импульс движения. Если даже в таком виде появляется желание продолжать, механику стоит развивать.
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-800 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-lg font-black text-white">{value}</div>
    </div>
  );
}

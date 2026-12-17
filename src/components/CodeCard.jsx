import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

const code = `public async Task<Result> Release(Guid loanId, CancellationToken ct)
{
    var loan = await _repo.GetAsync(loanId, ct);
    if (loan is null) return Result.NotFound(loanId);

    return loan.Stage switch
    {
        Stage.Approved => await _ledger.PostAsync(loan, ct),
        Stage.Pending  => Result.OnHold("Awaiting approval"),
        _              => Result.Rejected(loan.Stage),
    };
}`;

const CodeCard = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!inView) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTyped(code);
      setDone(true);
      return undefined;
    }

    let index = 0;
    const timer = window.setInterval(() => {
      index += 2;
      setTyped(code.slice(0, index));
      if (index >= code.length) {
        window.clearInterval(timer);
        setDone(true);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [inView]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117]"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="mono ml-2 truncate text-[11px] text-slate-400">
          suman@dev — ~/disbursement
        </span>
      </div>

      <pre className="code min-h-[280px] overflow-x-auto px-4 py-4 text-[12px] text-slate-200/90">
        <code>
          {typed}
          {!done && (
            <span className="caret-blink ml-px inline-block h-[1.05em] w-[7px] translate-y-[2px] bg-[color:var(--accent)]" />
          )}
        </code>
      </pre>
    </motion.div>
  );
};

export default CodeCard;

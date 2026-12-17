'use strict';
// A tube is a short string, bottom first. A digit represents one measure.
const Alchemy = (() => {
  const size=4;
  const top=t=>t[t.length-1];
  const uniform=t=>t.length>0 && t===t[0].repeat(t.length);
  const sealed=t=>t.length===size && uniform(t);
  const won=board=>board.every(t=>!t || sealed(t));
  const initial=layout=>[...layout.split(' '),'',''];

  function amount(a,b) {
    if (!a || sealed(a) || b.length>=size || (b && top(b)!==top(a))) return 0;
    let n=1;
    while (n<size-b.length && a[a.length-1-n]===top(a)) n++;
    return n;
  }
  function pour(board,i,j) {
    if (i===j || !Number.isInteger(i) || !Number.isInteger(j) || !board[i] || board[j]===undefined) return null;
    const n=amount(board[i],board[j]);
    if (!n) return null;
    const result=board.slice();
    result[j]+=board[i].slice(-n);
    result[i]=board[i].slice(0,-n);
    return result;
  }

  // Tubes with identical contents are interchangeable. Skip moves that merely
  // exchange two tubes, but allow them when the player chooses to do so.
  function moves(board) {
    const choices=[],sources=new Set();
    for (let i=0;i<board.length;i++) {
      const a=board[i];
      if (!a || sealed(a) || sources.has(a)) continue;
      sources.add(a);
      const destinations=new Set();
      for (let j=0;j<board.length;j++) {
        const b=board[j];
        if (i===j || destinations.has(b) || (!b && uniform(a))) continue;
        const n=amount(a,b);
        if (!n) continue;
        destinations.add(b);
        const exposed=a[a.length-1-n];
        const priority=(b?9:0)+(uniform(b)?5:0)+(n===a.length?6:0)
          +(exposed!==top(a)?3:0)+(exposed && board.some(t=>top(t)===exposed)?2:0)+n;
        choices.push({i,j,priority});
      }
    }
    return choices.sort((a,b)=>b.priority-a.priority);
  }
  // Bounded depth-first search. All published starting boards are verified.
  function solve(board,budget=3500) {
    const seen=new Set(), path=[];
    function search(state) {
      if (won(state)) return true;
      if (seen.size>=budget || path.length>=110) return false;
      const key=state.slice().sort().join('/');
      if (seen.has(key)) return false;
      seen.add(key);
      for (const {i,j} of moves(state)) {
        path.push([i,j]);
        if (search(pour(state,i,j))) return true;
        path.pop();
        if (seen.size>=budget) break;
      }
      return false;
    }
    return search(board)?path:null;
  }

  // Keep the entire path, not just the first suggestion. Re-solving at each
  // step can pick a different valid route that undoes the previous hint.
  function planner() {
    const plan=new Map();
    return board=>{
      const key=board.join('/');
      if (!plan.has(key)) {
        let state=board;
        const route=solve(board);
        if (!route) return null;
        plan.clear();
        for (const move of route) {
          plan.set(state.join('/'),move);
          state=pour(state,...move);
        }
      }
      return plan.get(key);
    };
  }

  // Replay validated moves so reload, undo and hints use the same rules.
  function replay(layout,history) {
    const boards=[initial(layout)];
    if (Array.isArray(history)) for (const move of history) {
      if (!Array.isArray(move) || move.length!==2 || won(boards.at(-1))) break;
      const next=pour(boards.at(-1),move[0],move[1]);
      if (!next) break;
      boards.push(next);
    }
    return boards;
  }
  return {size,top,initial,sealed,won,amount,pour,solve,moves,replay,planner};
})();
if (typeof module!=='undefined') module.exports=Alchemy;

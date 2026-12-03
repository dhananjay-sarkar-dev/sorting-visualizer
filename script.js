const $ = id => document.getElementById(id);
const algoEl = $('algo'), sizeEl = $('size'), speedEl = $('speed');
const newBtn = $('newBtn'), resetBtn = $('resetBtn'), startBtn = $('startBtn'), stopBtn = $('stopBtn');
const barsDiv = $('bars'), auxEl = $('aux'), statsEl = $('stats');
const complexityEl = $('complexity'), infoEl = $('info'), howEl = $('how');

let arr = [], original = [], bars = [], sortedSet = new Set();
let comparisons = 0, swaps = 0, sorting = false, stopFlag = false;

const complexity = {
  bubble: "Time: O(n²) | Space: O(1)",
  selection: "Time: O(n²) | Space: O(1)",
  insertion: "Time: O(n²), best case O(n) | Space: O(1)",
  merge: "Time: O(n log n) | Space: O(n)",
  quick: "Time: O(n log n) average, O(n²) worst | Space: O(log n)"
};

const how = {
  bubble: "Bubble Sort compares two neighbouring bars and swaps them if the left one is bigger. After every pass, the biggest remaining bar 'bubbles' to the right end and turns green.",
  selection: "Selection Sort scans the unsorted part to find the smallest bar (orange), then swaps it into the next position (purple). The sorted part grows from the left.",
  insertion: "Insertion Sort takes one bar (the key, orange) and slides it left past every bigger bar until it fits. The left side is always sorted, like arranging playing cards in your hand.",
  merge: "Merge Sort splits the array in halves, sorts each half, then merges them. Watch the Left and Right boxes: the smaller front value of the two is written into the main array each step.",
  quick: "Quick Sort picks a pivot (purple), moves smaller bars to its left and bigger bars to its right, then fixes the pivot in its final place (green) and repeats on both sides."
};

const sleep = () => new Promise(r => setTimeout(r, (101 - speedEl.value) * 4));

function updateText() {
  complexityEl.textContent = complexity[algoEl.value];
  howEl.textContent = how[algoEl.value];
}

function newArray() {
  const n = +sizeEl.value;
  arr = Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);
  original = arr.slice();
  comparisons = 0; swaps = 0;
  sortedSet = new Set();
  barsDiv.innerHTML = '';
  bars = arr.map(() => {
    const b = document.createElement('div');
    b.className = 'bar';
    b.appendChild(document.createElement('span'));
    barsDiv.appendChild(b);
    return b;
  });
  infoEl.textContent = 'Press Start to watch the algorithm work.';
  draw();
}

function resetArray() {
  if (sorting) return;
  arr = original.slice();
  comparisons = 0; swaps = 0;
  sortedSet = new Set();
  infoEl.textContent = 'Array reset. Press Start to sort it again.';
  draw();
}

// marks: {index: 'compare' | 'swap' | 'pivot' | 'min' | 'key'}
// range: [l, r] -> bars outside this range are dimmed
// aux: {left, right, li, ri} -> Left/Right boxes used by merge sort
function draw(marks = {}, range = null, aux = null) {
  const showNums = arr.length <= 30;
  bars.forEach((b, i) => {
    b.style.height = arr[i] + '%';
    b.firstChild.textContent = showNums ? arr[i] : '';
    let cls = 'bar';
    if (sortedSet.has(i)) cls += ' sorted';
    if (marks[i]) cls += ' ' + marks[i];
    if (range && (i < range[0] || i > range[1])) cls += ' dim';
    b.className = cls;
  });
  statsEl.textContent = `Comparisons: ${comparisons} | Swaps/Writes: ${swaps}`;
  updateText();
  drawAux(aux);
}

function auxBox(title, items, cur) {
  const bs = items.map((v, idx) => {
    const cls = idx < cur ? 'bar dim' : idx === cur ? 'bar compare' : 'bar';
    return `<div class="${cls}" style="height:${v}%"><span>${v}</span></div>`;
  }).join('');
  return `<div class="auxBox"><h4>${title}</h4><div class="auxBars">${bs}</div></div>`;
}

function drawAux(a) {
  if (!a) { auxEl.style.display = 'none'; return; }
  auxEl.style.display = 'flex';
  auxEl.innerHTML = auxBox('Left half', a.left, a.li) + auxBox('Right half', a.right, a.ri);
}

async function show(msg, marks = {}, range = null, aux = null) {
  if (stopFlag) throw 'stop';
  draw(marks, range, aux);
  if (msg) infoEl.textContent = msg;
  await sleep();
  if (stopFlag) throw 'stop';
}

/* ---------- BUBBLE ---------- */
async function bubble() {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      await show(`Compare ${arr[j]} and ${arr[j + 1]}`, { [j]: 'compare', [j + 1]: 'compare' });
      if (arr[j] > arr[j + 1]) {
        await show(`${arr[j]} is bigger than ${arr[j + 1]}, so swap them`, { [j]: 'swap', [j + 1]: 'swap' });
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        await show(`Swapped. ${arr[j + 1]} moves right`, { [j]: 'swap', [j + 1]: 'swap' });
        swapped = true;
      }
    }
    sortedSet.add(n - i - 1);
    await show(`Pass ${i + 1} done: ${arr[n - i - 1]} is now in its final place`);
    if (!swapped) break;
  }
}

/* ---------- SELECTION ---------- */
async function selection() {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    await show(`Find the smallest value from position ${i + 1} onwards`, { [i]: 'pivot', [min]: 'min' });
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      await show(`Is ${arr[j]} smaller than the current minimum ${arr[min]}?`, { [i]: 'pivot', [min]: 'min', [j]: 'compare' });
      if (arr[j] < arr[min]) {
        min = j;
        await show(`Yes! New minimum is ${arr[min]}`, { [i]: 'pivot', [min]: 'min' });
      }
    }
    if (min !== i) {
      await show(`Swap the minimum ${arr[min]} into position ${i + 1}`, { [i]: 'swap', [min]: 'swap' });
      [arr[i], arr[min]] = [arr[min], arr[i]];
      swaps++;
      await show(`Swapped`, { [i]: 'swap', [min]: 'swap' });
    }
    sortedSet.add(i);
  }
  sortedSet.add(n - 1);
}

/* ---------- INSERTION ---------- */
async function insertion() {
  sortedSet.add(0);
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    await show(`Pick ${key} as the key. Insert it into the sorted part on the left`, { [i]: 'key' });
    while (j >= 0) {
      comparisons++;
      await show(`Is ${arr[j]} bigger than ${key}?`, { [j]: 'compare', [j + 1]: 'key' });
      if (arr[j] <= key) break;
      arr[j + 1] = arr[j];
      arr[j] = key;
      swaps++;
      await show(`Yes, shift ${arr[j + 1]} right. ${key} moves left`, { [j]: 'key', [j + 1]: 'swap' });
      j--;
    }
    for (let k = 0; k <= i; k++) sortedSet.add(k);
    await show(`${key} is placed. Left part is sorted`, { [j + 1]: 'key' });
  }
}

/* ---------- MERGE ---------- */
async function mergeSort(l, r) {
  if (l >= r) return;
  const m = Math.floor((l + r) / 2);
  await show(`Split positions ${l + 1}-${r + 1} into two halves`, {}, [l, r]);
  await mergeSort(l, m);
  await mergeSort(m + 1, r);

  const left = arr.slice(l, m + 1);
  const right = arr.slice(m + 1, r + 1);
  let i = 0, j = 0, k = l;
  await show(`Merge the two sorted halves`, {}, [l, r], { left, right, li: i, ri: j });

  while (i < left.length && j < right.length) {
    comparisons++;
    await show(`Compare front values ${left[i]} (left) and ${right[j]} (right)`, { [k]: 'compare' }, [l, r], { left, right, li: i, ri: j });
    const v = left[i] <= right[j] ? left[i++] : right[j++];
    arr[k] = v;
    swaps++;
    await show(`Smaller value ${v} is written into the main array`, { [k]: 'swap' }, [l, r], { left, right, li: i, ri: j });
    k++;
  }
  while (i < left.length) {
    arr[k] = left[i++]; swaps++;
    await show(`Right half is empty, copy the rest of the left half`, { [k]: 'swap' }, [l, r], { left, right, li: i, ri: j });
    k++;
  }
  while (j < right.length) {
    arr[k] = right[j++]; swaps++;
    await show(`Left half is empty, copy the rest of the right half`, { [k]: 'swap' }, [l, r], { left, right, li: i, ri: j });
    k++;
  }
  await show(`Positions ${l + 1}-${r + 1} are now sorted`, {}, [l, r]);
}

/* ---------- QUICK ---------- */
async function quick(l, r) {
  if (l > r) return;
  if (l === r) { sortedSet.add(l); await show(`Single element ${arr[l]} is already sorted`, {}, [l, r]); return; }
  const pivot = arr[r];
  let i = l;
  await show(`Choose the last element ${pivot} as the pivot`, { [r]: 'pivot' }, [l, r]);
  for (let j = l; j < r; j++) {
    comparisons++;
    await show(`Is ${arr[j]} smaller than pivot ${pivot}?`, { [r]: 'pivot', [j]: 'compare', [i]: 'min' }, [l, r]);
    if (arr[j] < pivot) {
      if (i !== j) {
        await show(`Yes, swap ${arr[j]} to the left side`, { [r]: 'pivot', [i]: 'swap', [j]: 'swap' }, [l, r]);
        [arr[i], arr[j]] = [arr[j], arr[i]];
        swaps++;
        await show(`Swapped`, { [r]: 'pivot', [i]: 'swap', [j]: 'swap' }, [l, r]);
      }
      i++;
    }
  }
  await show(`Put the pivot ${pivot} between the smaller and bigger values`, { [r]: 'swap', [i]: 'swap' }, [l, r]);
  [arr[i], arr[r]] = [arr[r], arr[i]];
  swaps++;
  sortedSet.add(i);
  await show(`Pivot ${pivot} is in its final place`, { [i]: 'pivot' }, [l, r]);
  await quick(l, i - 1);
  await quick(i + 1, r);
}

/* ---------- CONTROLS ---------- */
startBtn.onclick = async () => {
  if (sorting) return;
  sorting = true; stopFlag = false;
  [startBtn, newBtn, resetBtn, algoEl, sizeEl].forEach(e => e.disabled = true);
  stopBtn.disabled = false;
  comparisons = 0; swaps = 0;
  sortedSet = new Set();

  try {
    const a = algoEl.value;
    if (a === 'bubble') await bubble();
    else if (a === 'selection') await selection();
    else if (a === 'insertion') await insertion();
    else if (a === 'merge') await mergeSort(0, arr.length - 1);
    else await quick(0, arr.length - 1);

    for (let i = 0; i < arr.length; i++) {
      sortedSet.add(i);
      draw();
      await new Promise(r => setTimeout(r, 20));
    }
    infoEl.textContent = `Sorted! ${comparisons} comparisons and ${swaps} swaps/writes.`;
  } catch (e) {
    if (e !== 'stop') throw e;
    sortedSet = new Set();
    draw();
    infoEl.textContent = 'Stopped. Press Reset to replay the same array.';
  }

  [startBtn, newBtn, resetBtn, algoEl, sizeEl].forEach(e => e.disabled = false);
  stopBtn.disabled = true;
  sorting = false;
};

stopBtn.onclick = () => { stopFlag = true; };
newBtn.onclick = newArray;
resetBtn.onclick = resetArray;
sizeEl.oninput = () => { if (!sorting) newArray(); };
algoEl.onchange = () => { updateText(); infoEl.textContent = 'Press Start to watch the algorithm work.'; };
newArray();
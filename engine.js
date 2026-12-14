// The figures, instructions and event timings are synthetic. The same reviewer
// inspects evidence, reasoning and copy. A repair returns to the stage owner.
export const roles = {
  main: ['Main', '#64f1c2', '작업 배정 · 최종 발행', 'Dispatch & publish',
    '입력과 실행 단계를 기록해. 세 번의 검수 결과와 최종 문서가 모두 있을 때만 발행해. 작업이 끊기면 마지막으로 저장한 단계에서 재개해.',
    'Track each handoff. Publish only with all three approvals and a final document. Resume interrupted work from the last checkpoint.'],
  research: ['Research', '#54c6ff','시장 자료 조사','Collect evidence',
    '표본의 기준일과 출처를 적고 상승·하락·보합 수를 모아. 합계와 미확인 항목을 함께 넘겨. 투자 의견은 쓰지 마.',
    'Record the source and date. Return counts of rising, falling and flat issues along with the total and any missing data. Leave interpretation to Judge.'],
  red: ['Red Team', '#ff747d','단계별 독립 검수','Review each handoff',
    '1차는 원자료와 합계, 2차는 결론의 근거, 3차는 원문과 최종 문구를 대조해. 틀리면 STOP과 사유, 수정 담당을 반환해. 직접 고치지 마.',
    'Check counts against the source, claims against evidence, then copy against the approved claims. On failure return STOP, the reason and the responsible owner. Never rewrite their work.'],
  judge: ['Judge', '#ffbb60','근거 해석 · 판단','Interpret evidence',
    '통과한 자료만 읽어. 상승 비중을 계산하고 관찰한 사실과 해석의 한계를 분리해. 다음 날의 주가를 단정하지 마.',
    'Use only approved evidence. Calculate the share of advancing issues. Separate observations from limitations. Do not predict tomorrow’s prices.'],
  writer: ['Writer', '#b298ff','리포트 작성','Compose report',
    '승인한 수치와 판단으로 요약문을 써. 출처와 표본 범위를 남겨. 새 수치나 매매 의견을 덧붙이지 마.',
    'Summarize the approved facts and interpretation. Retain the source and sample scope. Add no new figures or trading opinions.']
}
export const scenarios = {
  conflict:['데이터 충돌과 재검수','Conflicting data'],
  clean:['정상 발행','Clean run'],
  recovery:['중단 후 재개','Interrupted run']
}
const source = Object.freeze({up:58, down:34, flat:8, size:100})
export const total = d=>d.up+d.down+d.flat
export function review(d){
  return total(d)===source.size && Object.keys(source).every(k=>source[k]===d[k])
}
export const canPublish = s=>s.checks.every(Boolean) && s.checks.length===3 && s.draft && review(s.data)
export function run(id) {
  if (!Object.hasOwn(scenarios,id)) throw Error('Unknown scenario')
  const frames=[]
  const state={data:null,checks:[false,false,false],share:null,draft:false,published:false}
  function emit(role,tag,ko,en,descKo,descEn,duration=3.8){
    const prev=frames.at(-1)
    frames.push({...state, checks:[...state.checks], role, tag, title:[ko,en], detail:[descKo,descEn],
      from:prev?.role||'main', start:prev ? prev.start+prev.duration : 0, duration})
  }
  emit('main','START','리서치 요청','Research requested','가상 시장 100종목의 등락 현황을 조사해 리포트로 만들어.','Prepare a breadth report for a fictional market of 100 stocks.',2.9)
  state.data={...source,up:id==='conflict'?61:58}
  const {up,down,flat}=state.data
  emit('research','DATA','표본 집계','Sample collected',`상승 ${up} · 하락 ${down} · 보합 ${flat}종목. 집계표를 검수로 넘겼어.`,`${up} up, ${down} down, ${flat} flat. Counts sent for review.`)
  if(id==='recovery'){
    emit('main','HALT','후속 작업 중단','Handoff stalled','수집 작업은 성공했지만 검수 기록과 보고서가 없어. 발행을 보류했어.','Collection returned OK, but review receipts and the report are missing. Publishing is on hold.',4.6)
    emit('main','RESUME','저장한 지점에서 재개','Checkpoint restored','수집한 표본을 다시 쓰고 누락된 1차 검수부터 재개해.','Reuse the stored sample. Resume at the first missing review.')
  }
  if(!review(state.data)){
    emit('red','STOP','합계 불일치로 반려','Count mismatch',`기준 100종목에 합계 ${total(state.data)}종목. 상승 집계를 다시 확인하라고 Research에 돌려보냈어.`,`Expected 100, counted ${total(state.data)}. Returning the evidence to Research for a recount.`,5.4)
    state.data={...source}
    emit('research','FIX','중복 3건 제거','Duplicates removed','중복된 3건을 뺐어. 상승 61 → 58종목, 표본 합계 100종목으로 정정했어.','Removed three duplicates. Advances fell from 61 to 58. The total now matches 100.',4.4)
  }
  state.checks[0]=review(state.data)
  if(!state.checks[0]) throw Error('Evidence rejected')
  emit('red','PASS','1차 · 자료 검수','01 · Evidence verified','58 + 34 + 8 = 100. 원자료와 대조를 마쳤어.','58 + 34 + 8 = 100. All counts match the reference sample.')
  state.share=100*state.data.up/source.size
  emit('judge','VIEW','시장 흐름 해석','Breadth assessed','표본의 58%가 상승했어. 하루치 자료라 추세가 이어질지는 알 수 없어.','58% of the sample advanced. A single day cannot establish a trend.')
  state.checks[1]=state.checks[0] && state.share===100*source.up/source.size
  emit('red','PASS','2차 · 판단 검수','02 · Reasoning verified','상승 비율을 다시 계산했어. 해석 범위는 당일 표본으로 제한했어.','The share was recalculated. The interpretation stays within the sample.')
  state.draft=state.checks[1]
  emit('writer','DRAFT','리포트 초안 작성','Report drafted','검수를 통과한 수치와 해석을 모아 시장 요약 한 장을 작성했어.','The approved figures and interpretation are now in a one-page brief.')
  state.checks[2]=state.draft && state.checks[1] && review(state.data)
  emit('red','PASS','3차 · 문서 검수','03 · Copy verified','보고서 수치와 승인한 판단을 대조했어. 최종 문서를 넘겼어.','The brief matches the approved figures and interpretation. Ready for delivery.')
  state.published=canPublish(state)
  if(!state.published) throw Error('Publication blocked')
  emit('main','DONE','최종 리포트 발행','Report published','검수 3건과 최종 문서를 확인했어. 완성된 리포트를 열어봐.','Three approvals and a final document confirmed. Open the published brief.',2)
  return frames
}

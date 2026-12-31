const lisbonDay = () =>
  new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());

export function mountReservation(venue) {
  const form=document.querySelector('#reservation-form');
  const date=document.querySelector('#reserve-date');
  const time=document.querySelector('#reserve-time');
  const guests=document.querySelector('#reserve-guests');
  const review=document.querySelector('#reservation-review');
  const summary=document.querySelector('#reservation-summary');
  const note=document.querySelector('#reservation-note');
  const official=document.querySelector('#reservation-official');
  const direct=document.querySelector('#reservation-direct');
  const copy=document.querySelector('#copy-reservation');
  const limit=12;
  let prepared='';

  direct.href=venue.reservation;
  date.min=lisbonDay();
  date.value=date.min;
  for(let i=1;i<=limit;i++) guests.add(new Option(String(i),String(i),i===2,i===2));

  function updateReview() {
    const dayLabel=new Intl.DateTimeFormat('pt-PT',{dateStyle:'long',timeZone:'Europe/Lisbon'})
      .format(new Date(date.value+'T12:00:00Z'));
    const number=Number(guests.value);
    prepared='Lídia · '+dayLabel+' · '+time.value+' · '+number+(number===1?' pessoa':' pessoas');
    summary.textContent=prepared;
    note.textContent='Confirma a disponibilidade e seleciona a hora no sistema oficial.';
    const booking=new URL(venue.reservation);
    booking.searchParams.set('date',date.value);
    booking.searchParams.set('party_size',String(number));
    official.href=booking.href;
    copy.textContent='Copiar dados';
    review.hidden=false;
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    date.min=lisbonDay();
    if(!form.reportValidity())return;
    updateReview();
    official.focus({preventScroll:true});
  });
  form.addEventListener('change',()=>{review.hidden=true;});
  copy.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(prepared);
      copy.textContent='Dados copiados';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(summary);
      const selection=getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent='Dados selecionados';
    }
  });
}

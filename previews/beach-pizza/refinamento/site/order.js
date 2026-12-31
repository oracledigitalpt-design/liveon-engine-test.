function initBeachOrder({ $, items, imagePath, money, reducedMotion, getProduct, getQuantity, setQuantity }) {
  const cart = new Map();
  const dialog = $('cart');
  const preview = $('waPreview');
  const extras = $('extras');
  const printButton = $('printReceipt');
  let receipt;
  let printing = false;
  let returnToSelection = false;
  const extraChoices = [...extras.querySelectorAll('input')];

  function element(tag, className = '', value = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = value;
    return node;
  }

  function orderTotal() {
    return [...cart.values()].reduce((total, line) => total + line.quantity * items[line.index][3], 0);
  }

  function hasExtras() {
    return [...cart.values()].some(line => line.extras.length);
  }

  function orderDetails() {
    return [
      ['Nome', $('pickupName').value.trim()],
      ['Recolha pretendida', $('pickupTime').value],
      ['Notas', $('pickupNotes').value.trim()],
    ].filter(([, value]) => value);
  }

  function updateProductPrice() {
    const unitPrice = items[getProduct()][3];
    const quantity = getQuantity();
    $('quantity').textContent = quantity;
    $('price').textContent = money(unitPrice * quantity);
    $('priceDetail').textContent = quantity > 1 ? quantity + ' × ' + money(unitPrice) : 'Por unidade';
  }

  function resetProduct(product) {
    extras.hidden = product[5] !== 'Pizzas';
    extras.open = false;
    extraChoices.forEach(choice => { choice.checked = false; });
    updateProductPrice();
  }

  function showSelection() {
    preview.hidden = true;
  }

  function update() {
    const count = [...cart.values()].reduce((sum, line) => sum + line.quantity, 0);
    $('basketCount').textContent = count;
    $('basketCount').dataset.filled = String(count > 0);
    $('basket').setAttribute('aria-label', 'Carrinho, ' + count + ' itens');
    if (!dialog.open) return;

    const list = $('lines');
    list.replaceChildren();
    for (const [key, line] of cart) {
      const product = items[line.index];
      const row = element('div', 'cart-row');
      const image = element('img');
      image.alt = '';
      image.src = imagePath(product[4]);
      const info = element('div');
      info.append(element('div', 'cart-item-name', product[0]));
      if (line.extras.length) info.append(element('small', 'cart-extras', line.extras.join(', ') + ' · sob consulta'));
      const quantity = element('div', 'cart-qty');
      for (const delta of [-1, 0, 1]) {
        const control = element(delta ? 'button' : 'span', '', delta < 0 ? '−' : delta > 0 ? '+' : line.quantity);
        if (delta) {
          control.type = 'button';
          control.setAttribute('aria-label', (delta < 0 ? 'Retirar uma unidade de ' : 'Adicionar uma unidade de ') + product[0]);
          control.dataset.line = key;
          control.dataset.delta = delta;
          control.onclick = () => {
            line.quantity = Math.min(99, line.quantity + delta);
            if (!line.quantity) cart.delete(key);
            update();
            const next = [...list.querySelectorAll('button')].find(button => button.dataset.line === key && Number(button.dataset.delta) === delta);
            (next || (cart.size ? printButton : $('keepShopping'))).focus({preventScroll:true});
          };
        }
        quantity.append(control);
      }
      info.append(quantity);
      row.append(image, info, element('span', 'cart-item-price', money(product[3] * line.quantity)));
      list.append(row);
    }
    if (!count) list.append(element('p', 'cart-empty', 'Ainda não escolheste nenhum produto.'));
    $('pickup').hidden = !count;
    $('total').textContent = money(orderTotal());
    printButton.disabled = $('whatsappDemo').disabled = !count;
    $('total').previousElementSibling.textContent = hasExtras() ? 'Total estimado sem extras' : 'Total estimado';
  }

  function describeLine(line) {
    return line.quantity + ' × ' + items[line.index][0];
  }

  async function printReceipt() {
    if (!cart.size || printing) return;
    printing = true;
    const error = $('receiptError');
    error.hidden = true;
    try {
      if (!receipt) {
        const { mountReceipt } = await import('./core/receipt.js?v=1');
        receipt = mountReceipt({
          brand:'Beach Pizza',
          subtitle:'Marina de Cascais · loja 45 AB',
          demo:true,
          onFinish:() => {
            returnToSelection = false;
            dialog.close();
          },
          onBack:() => {
            if (!returnToSelection || !dialog.open) return;
            showSelection();
            update();
            printButton.focus({preventScroll:true});
          },
        });
      }
      if (!dialog.open || !cart.size) return;
      const rows = [...cart.values()].map(line => ({
        name:items[line.index][0] + (line.extras.length ? ' · ' + line.extras.join(', ') + ' (sob consulta)' : ''),
        quantity:line.quantity,
        unitCents:items[line.index][3],
      }));
      const details = orderDetails().map(([label, value]) => label + ': ' + value);
      if (hasExtras()) details.push('Extras sob consulta, fora do total.');
      returnToSelection = true;
      if (receipt.open({items:rows, hasUnpriced:hasExtras(), details})) {
        document.querySelector('.liveon-receipt').scrollTop = 0;
        document.dispatchEvent(new Event('liveon:receipt-print'));
      } else {
        returnToSelection = false;
      }
    } catch (failure) {
      console.error('LIVEON Receipt', failure);
      showSelection();
      error.textContent = 'Não foi possível abrir o talão. Tenta novamente.';
      error.hidden = false;
      printButton.focus({preventScroll:true});
    } finally {
      printing = false;
    }
  }

  for (const [id, delta] of [['minus', -1], ['plus', 1]]) {
    $(id).onclick = () => {
      setQuantity(Math.max(1, Math.min(99, getQuantity() + delta)));
      updateProductPrice();
    };
  }
  $('add').onclick = () => {
    const index = getProduct();
    const selected = extras.hidden ? [] : extraChoices.filter(choice => choice.checked).map(choice => choice.value);
    const key = JSON.stringify([index, selected]);
    const line = cart.get(key) || {index, extras:selected, quantity:0};
    const added = Math.min(99 - line.quantity, getQuantity());
    line.quantity += added;
    cart.set(key, line);
    update();
    $('notice').textContent = added ? added + ' × ' + items[index][0] + ' na seleção' : 'Limite de 99 unidades por artigo.';
    if (!reducedMotion.matches) $('basketCount').animate([{scale:1},{scale:1.22},{scale:1}],{duration:180});
  };
  $('basket').onclick = () => {
    if (dialog.open) return;
    showSelection();
    dialog.showModal();
    update();
    dialog.scrollTop = 0;
  };
  $('close').onclick = $('keepShopping').onclick = () => dialog.close();
  $('backPreview').onclick = () => {
    showSelection();
    $('whatsappDemo').focus();
  };
  $('whatsappDemo').onclick = () => {
    if (!cart.size) return;
    const lines = [...cart.values()].map(line => [
      describeLine(line) + ' — ' + money(line.quantity * items[line.index][3]),
      ...(line.extras.length ? ['   Extras: ' + line.extras.join(', ') + ' (sob consulta)'] : []),
    ].join('\n'));
    $('waMessage').textContent = [
      'Olá, Beach Pizza! Gostaria de fazer o seguinte pedido:', '',
      ...lines, '',
      (hasExtras() ? 'Total estimado sem extras: ' : 'Total estimado: ') + money(orderTotal()),
      ...orderDetails().map(([label, value]) => label + ': ' + value),
      'Podem confirmar a disponibilidade e a recolha?',
    ].join('\n');
    $('waTitle').textContent = 'WhatsApp · Simulação';
    preview.hidden = false;
    dialog.scrollTop = 0;
    $('simulateSend').focus({preventScroll:true});
  };
  printButton.onclick = $('simulateSend').onclick = printReceipt;
  update();
  return {resetProduct};
}

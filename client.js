window.__ModuleLoader__.load({
  id: '@local/dsh-quick-reply',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useRef, useCallback } = React;

    const NS = 'quick-reply';
    const STORAGE_KEY = 'dsh.quick-reply.items';

    const zh = {
      'bar.label': '快捷回复',
      'bar.add': '添加快捷回复',
      'bar.empty': '还没有快捷回复，点 + 添加',
      'bar.hint': '点击插入到输入框',
      'bar.placeholder': '输入常用回复内容…',
      'bar.save': '保存',
      'bar.cancel': '取消',
      'bar.done': '完成',
      'bar.delete': '删除',
      'bar.reset': '恢复默认',
      'bar.useDraft': '用当前草稿',
    };
    const en = {
      'bar.label': 'Quick replies',
      'bar.add': 'Add a quick reply',
      'bar.empty': 'No quick replies yet — click + to add one',
      'bar.hint': 'Click to insert into the composer',
      'bar.placeholder': 'Type a quick reply…',
      'bar.save': 'Save',
      'bar.cancel': 'Cancel',
      'bar.done': 'Done',
      'bar.delete': 'Delete',
      'bar.reset': 'Reset to defaults',
      'bar.useDraft': 'Use current draft',
    };

    const DEFAULTS = [
      { id: 'default-continue', text: '继续' },
      { id: 'default-detail', text: '展开说明一下' },
      { id: 'default-summary', text: '把上面的内容总结成要点' },
      { id: 'default-review', text: '检查一下刚才的改动有没有问题' },
      { id: 'default-tests', text: '给这部分补上测试' },
    ];

    let seq = 0;
    function nextId() {
      seq += 1;
      return 'qr-' + Date.now().toString(36) + '-' + seq;
    }

    function normalizeItem(raw) {
      if (raw === null || typeof raw !== 'object') return null;
      const text = typeof raw.text === 'string' ? raw.text.trim() : '';
      if (text === '') return null;
      const id = typeof raw.id === 'string' && raw.id !== '' ? raw.id : nextId();
      return { id, text };
    }

    function readItems() {
      try {
        if (typeof localStorage === 'undefined') return DEFAULTS.slice();
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw === null) return DEFAULTS.slice();
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return DEFAULTS.slice();
        return parsed.map(normalizeItem).filter((item) => item !== null);
      } catch (_error) {
        return DEFAULTS.slice();
      }
    }

    function writeItems(items) {
      try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch (_error) {
        /* storage is best effort */
      }
    }

    const NO_INPUT = () => '';

    function labelOf(item) {
      const text = item.text.replace(/\s+/g, ' ').trim();
      return text.length > 12 ? text.slice(0, 12) + '…' : text;
    }

    const CSS = [
      '.dshqr-root{box-sizing:border-box;display:flex;align-items:flex-start;gap:8px;',
      'width:calc(100% - var(--dsh-composer-side-clearance, 16px) - var(--dsh-composer-side-clearance, 16px) - var(--dsh-composer-dock-inset, 8px) - var(--dsh-composer-dock-inset, 8px));',
      'max-width:calc(var(--dsh-composer-card-max-width, 900px) - var(--dsh-composer-dock-inset, 8px) - var(--dsh-composer-dock-inset, 8px));',
      'margin:0 auto;padding:0 var(--dsh-composer-dock-inset, 8px);min-width:0;}',
      '.dshqr-lead{flex:none;display:grid;place-items:center;height:26px;padding-top:2px;color:var(--dsw-alias-brand-primary);opacity:.85;}',
      '.dshqr-scroller{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:2px 0;}',
      '.dshqr-chip{display:inline-flex;align-items:center;gap:4px;flex:none;height:26px;padding:0 10px;',
      'border-radius:999px;border:.5px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);',
      'color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;cursor:pointer;white-space:nowrap;}',
      '.dshqr-chip:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);}',
      '.dshqr-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}',
      '.dshqr-chipText{border:none;background:0 0;color:inherit;font:inherit;font-size:12px;line-height:18px;padding:0;cursor:pointer;max-width:220px;overflow:hidden;text-overflow:ellipsis;}',
      '.dshqr-del{flex:none;display:grid;place-items:center;width:16px;height:16px;padding:0;border:none;border-radius:999px;',
      'background:0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1;cursor:pointer;}',
      '.dshqr-del:hover{background:var(--dsw-alias-state-error-primary);color:#fff;}',
      '.dshqr-add{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:26px;padding:0;',
      'border-radius:999px;border:.5px dashed var(--dsw-alias-border-l2);background:0 0;',
      'color:var(--dsw-alias-label-secondary);font-size:14px;line-height:1;cursor:pointer;}',
      '.dshqr-add:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);}',
      '.dshqr-add:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px;}',
      '.dshqr-empty{flex:none;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;opacity:.8;}',
      '.dshqr-editor{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-width:0;}',
      '.dshqr-input{box-sizing:border-box;flex:1;min-width:0;height:30px;padding:0 10px;border-radius:999px;',
      'border:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);',
      'color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none;}',
      '.dshqr-input:focus{border-color:var(--dsw-alias-brand-primary);}',
      '.dshqr-btn{flex:none;height:28px;padding:0 12px;border-radius:999px;border:.5px solid var(--dsw-alias-border-l1);',
      'background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;cursor:pointer;}',
      '.dshqr-btn:hover{background:var(--dsw-alias-bg-layer-2);}',
      '.dshqr-btn[data-primary]{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);}',
      '.dshqr-btn[data-primary]:hover{background:var(--dsw-alias-bg-layer-2);}',
      '.dshqr-btn:disabled{opacity:.5;cursor:default;}',
    ].join('');

    function QuickReplyBar(props) {
      const inputActions = props.inputActions;
      const t = typeof props.t === 'function' ? props.t : (key) => key;
      const useInput = typeof props.useInput === 'function' ? props.useInput : NO_INPUT;
      const draft = useInput((state) => (state !== null && typeof state === 'object' && typeof state.draft === 'string' ? state.draft : ''));

      const [items, setItems] = useState(readItems);
      const [editing, setEditing] = useState(false);
      const [value, setValue] = useState('');
      const inputRef = useRef(null);
      const lastInsertAt = useRef(0);

      const commit = useCallback((next) => {
        setItems(next);
        writeItems(next);
      }, []);

      const insert = useCallback((text) => {
        if (typeof text !== 'string' || text === '' || inputActions === null || inputActions === undefined) return;
        const now = Date.now();
        if (now - lastInsertAt.current < 400) return;
        lastInsertAt.current = now;
        const base = typeof draft === 'string' ? draft : '';
        const payload = base !== '' && !/\s$/.test(base) ? ' ' + text : text;
        let applied = false;
        try {
          if (typeof inputActions.captureInsertion === 'function' && typeof inputActions.insertText === 'function') {
            const span = inputActions.captureInsertion();
            applied = inputActions.insertText(payload, span) === true;
          }
        } catch (_error) {
          applied = false;
        }
        if (applied) return;
        try {
          if (typeof inputActions.setDraft === 'function') {
            inputActions.setDraft(base.trim() === '' ? text : base.replace(/\s+$/, '') + '\n' + text);
          }
        } catch (_error) {
          /* the composer refused the write */
        }
      }, [inputActions, draft]);

      const addItem = useCallback(() => {
        const text = value.trim();
        if (text === '') return;
        commit(items.concat([{ id: nextId(), text }]));
        setValue('');
      }, [commit, items, value]);

      const removeItem = useCallback((id) => {
        commit(items.filter((item) => item.id !== id));
      }, [commit, items]);

      const resetItems = useCallback(() => {
        commit(DEFAULTS.map((item) => ({ id: nextId(), text: item.text })));
      }, [commit]);

      const style = h('style', { key: 'dshqr-style' }, CSS);

      React.useEffect(() => {
        if (!editing) return undefined;
        const node = inputRef.current;
        if (node !== null && typeof node.focus === 'function') node.focus();
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.stopPropagation();
          setEditing(false);
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => document.removeEventListener('keydown', onKeyDown, true);
      }, [editing]);

      if (editing) {
        const useDraft = () => {
          setValue(typeof draft === 'string' ? draft : '');
          if (inputRef.current !== null && typeof inputRef.current.focus === 'function') inputRef.current.focus();
        };
        return h('div', { className: 'dshqr-root', 'data-quick-reply-bar': '' },
          style,
          h('div', { className: 'dshqr-editor' },
            h('input', {
              ref: inputRef,
              className: 'dshqr-input',
              value,
              placeholder: t('bar.placeholder'),
              'aria-label': t('bar.add'),
              onChange: (event) => setValue(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addItem();
                } else if (event.key === 'Escape') {
                  event.preventDefault();
                  setEditing(false);
                }
              },
            }),
            h('button', {
              type: 'button',
              className: 'dshqr-btn',
              onClick: useDraft,
              title: t('bar.useDraft'),
            }, t('bar.useDraft')),
            h('button', {
              type: 'button',
              className: 'dshqr-btn',
              'data-primary': '',
              disabled: value.trim() === '',
              onClick: addItem,
            }, t('bar.save')),
            h('button', {
              type: 'button',
              className: 'dshqr-btn',
              onClick: resetItems,
            }, t('bar.reset')),
            h('button', {
              type: 'button',
              className: 'dshqr-btn',
              onClick: () => setEditing(false),
            }, t('bar.done')),
          ),
        );
      }

      const chips = items.map((item) => h('span', {
        key: item.id,
        className: 'dshqr-chip',
        onMouseDown: (event) => event.preventDefault(),
      },
      h('button', {
        type: 'button',
        className: 'dshqr-chipText',
        title: item.text + '\n' + t('bar.hint'),
        onClick: () => insert(item.text),
      }, labelOf(item)),
      h('button', {
        type: 'button',
        className: 'dshqr-del',
        title: t('bar.delete'),
        'aria-label': t('bar.delete'),
        onClick: () => removeItem(item.id),
      }, '×'),
      ));

      const addButton = h('button', {
        type: 'button',
        className: 'dshqr-add',
        title: t('bar.add'),
        'aria-label': t('bar.add'),
        onMouseDown: (event) => event.preventDefault(),
        onClick: () => {
          setEditing(true);
          setValue('');
        },
      }, '+');

      return h('div', { className: 'dshqr-root', 'data-quick-reply-bar': '' },
        style,
        h('span', { className: 'dshqr-lead', 'aria-hidden': true, title: t('bar.label') }, '⚡'),
        h('div', { className: 'dshqr-scroller', role: 'toolbar', 'aria-label': t('bar.label') },
          chips.length === 0 ? h('span', { className: 'dshqr-empty' }, t('bar.empty')) : chips,
          addButton,
        ),
      );
    }

    return {
      name: 'quick-reply',
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'quick-reply: dictionaries');
        ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'quick-reply',
          order: 5,
          locale: NS,
        }, QuickReplyBar));
      },
    };
  },
});

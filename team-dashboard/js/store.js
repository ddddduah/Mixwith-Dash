/* 저장소
   지금은 이 브라우저(localStorage)에만 저장한다. 다른 사람이나 다른 기기에서는 보이지 않는다.
   팀이 함께 쓰려면 이 파일만 데이터베이스에 맞게 바꾼다. app.js가 쓰는 것은 아래 모양뿐이다.

   db.doc('tasks/아이디').get()            -> { exists, data() }
   db.doc('tasks/아이디').set(내용)        -> 문서 전체를 새 내용으로 바꿈
   db.doc('tasks/아이디').delete()
   db.collection('tasks').onSnapshot(fn)  -> 바뀔 때마다 fn({ docs: [{ id, data() }], metadata: { fromCache } })
   user.id()                              -> 로그인한 사람의 고유 아이디

   문서 묶음: people(팀원), projects, tasks, notes(한마디), members(계정과 팀원 연결),
   marks·asks·opens(메모 표시·열람 요청·허용본), data/users/<아이디>(상세 메모 원문, 본인만 읽어야 함) */
(() => {
  const KEY = 'team-dashboard-data';
  const listeners = new Set();
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  };
  let data = read();

  const snapshot = (collection) => {
    const head = collection + '/';
    const docs = Object.keys(data)
      .filter((path) => path.startsWith(head) && !path.slice(head.length).includes('/'))
      .map((path) => ({ id: path.slice(head.length), exists: true, data: () => structuredClone(data[path]) }));
    return { docs, metadata: { fromCache: false } };
  };
  const tell = (path) => {
    const collection = path && path.slice(0, path.lastIndexOf('/'));
    for (const l of listeners) if (!path || l.collection === collection) l.fn(snapshot(l.collection));
  };
  const commit = (path, value) => {
    const next = { ...read() };
    if (value === null) delete next[path];
    else next[path] = value;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch (e) {
      throw { code: e.name === 'QuotaExceededError' ? 'quota_exceeded' : 'blocked' };
    }
    data = next;
    tell(path);
  };

  /* 다른 탭에서 고치면 이 탭에도 바로 보이게 */
  addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    data = read();
    tell();
  });

  self.TeamStore = {
    /* 이 브라우저에만 저장한다는 표시. 데이터베이스를 연결하면 지운다 */
    local: true,
    db: {
      doc: (path) => ({
        get: async () => ({ exists: path in data, data: () => structuredClone(data[path]) }),
        set: async (value) => commit(path, value),
        delete: async () => commit(path, null),
      }),
      collection: (collection) => ({
        onSnapshot: (fn) => {
          const l = { collection, fn };
          listeners.add(l);
          queueMicrotask(() => fn(snapshot(collection)));
          return () => listeners.delete(l);
        },
      }),
    },
    user: { id: async () => 'local', can: async () => true, profiles: async () => ({}) },
  };
})();

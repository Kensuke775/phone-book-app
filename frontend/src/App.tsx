import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';

// ReactQueryを入れる前の取得
// const fetchContacts = async () => {
// const response = await fetch('http://localhost:8080/api/contacts');
// const result = await response.json();
// setContacts(result);
// };
// メリット
// 1. リアルタイムではありません。「タブに戻ってきた時」だけです
// 常時監視しているわけではなく、ブラウザのタブを非表示→また表示、というタイミングだけ反応します。WebSocketのような「サーバー側の変化を常にリアルタイムで受信する」仕組みとは別物です。デフォルトで有効になっている機能なので、特別な設定をしなくても効いています。本当の意味でのリアルタイム更新(他の人が登録したら自分の画面にも即座に反映される、など)がしたければ、WebSocketなど別の技術が必要です。

// 2. 「地味なバグ」の具体例
// 一番わかりやすい例を挙げます。もし検索ボックスに素早くタイピングして、1文字打つごとにAPIを叩くような画面を作った場合、通信の速さによっては、後から送ったリクエストの結果が先に返ってきて、古いリクエストの結果が後から上書きしてしまう、ということが起こり得ます(例: 「た」→「たな」と打った時、「た」の結果が遅れて返ってきて「たなか」の検索結果を上書きしてしまう)。手書きのfetchだとこれを防ぐには自分でロジックを書く必要がありますが、React Queryは内部で「今表示すべきは最新のリクエストの結果だけ」と自動的に判断してくれます。今回のアプリではまだ体感できていませんが、検索機能を作るタイミングで関係してくる話です。

// 3. useMemoとは無関係です
// これは誤解なので訂正します。useMemoは「1つのコンポーネントの中で、重い計算結果を再計算せず使い回す」ための全く別のReactの機能です。

// React Queryのキャッシュは、main.tsxで作ったQueryClientというアプリ全体で共有される1つの保管庫に、queryKeyをキーにしてサーバーから取ってきたデータを保存しておく仕組みです。useMemoのような「1コンポーネント内・1回のレンダリングの中だけの最適化」ではなく、「アプリ全体・複数コンポーネントにまたがって、フェッチしたデータそのものを使い回す」という、スコープも目的も違うものです。

// 4. isLoadingなど
// はい、useQuery・useMutationの戻り値に最初から含まれています。追加のコードなしで使えます。

type Contact = {
  id: number;
  name: string;
  kana: string;
  phoneNumber: string;
  email: string | null;
  address: string | null;
};

function App() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    kana: '',
    phoneNumber: '',
    email: '',
    address: '',
  });
  const [keyword, setKeyword] = useState('');
  const [editindId, setEditingId] = useState<number | null>(null);

  const { data: contacts = [] } = useQuery<Contact[]>({
    queryKey: ['contacts', keyword],
    queryFn: async () => {
      const url = keyword ? `http://localhost:8080/api/contacts/search?keyword=${encodeURIComponent(keyword)}` : 'http://localhost:8080/api/contacts';
      const response = await fetch(url);
      return response.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, contact }: { id: number; contact: typeof form }) => {
      await fetch(`http://localhost:8080/api/contacts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      setForm({ name: '', kana: '', phoneNumber: '', email: '', address: '' });
      setEditingId(null);
    },
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const createMutation = useMutation({
    mutationFn: async (newContact: typeof form) => {
      await fetch(`http://localhost:8080/api/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newContact),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      setForm({ name: '', kana: '', phoneNumber: '', email: '', address: '' });
    },
  });

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (editindId !== null) updateMutation.mutate({ id: editindId, contact: form });
    else createMutation.mutate(form);
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await fetch(`http://localhost:8080/api/contacts/${id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  const handleEditClick = (contact: Contact) => {
    setForm({
      name: contact.name,
      kana: contact.kana,
      phoneNumber: contact.phoneNumber,
      email: contact.email ?? '',
      address: contact.address ?? '',
    });
    setEditingId(contact.id);
  };

  return (
    <div>
      <div>
        {contacts.map((contact) => (
          <li key={contact.id}>
            <div>
              <p>{contact?.name}</p>
              <button onClick={() => handleEditClick(contact)}>編集</button>
            </div>
            <div>{contact?.kana}</div>
            <div>{contact?.phoneNumber}</div>
            <div>{contact?.email}</div>
            <div>{contact?.address}</div>
            <button onClick={() => handleDelete(contact.id)}>削除</button>
          </li>
        ))}
      </div>
      <div>
        <p>名前 - かなで検索</p>
        <input type="text" name="keyword" onChange={(e) => setKeyword(e.target.value)} value={keyword} />
      </div>
      <div>
        <form name="submit" onSubmit={handleSubmit}>
          <input type="text" name="name" onChange={handleChange} value={form.name} />
          <input type="text" name="kana" onChange={handleChange} value={form.kana} />
          <input type="text" name="phoneNumber" onChange={handleChange} value={form.phoneNumber} />
          <input type="text" name="email" onChange={handleChange} value={form.email} />
          <input type="text" name="address" onChange={handleChange} value={form.address} />
          <button>送信</button>
        </form>
      </div>
    </div>
  );
}

export default App;

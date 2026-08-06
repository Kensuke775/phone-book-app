import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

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
      const url = keyword
        ? `http://localhost:8080/api/contacts/search?keyword=${encodeURIComponent(keyword)}`
        : 'http://localhost:8080/api/contacts';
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

  const handleCancelEdit = () => {
    setForm({ name: '', kana: '', phoneNumber: '', email: '', address: '' });
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <h1 className="text-2xl font-semibold tracking-tight">電話帳</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {editindId !== null ? '連絡先を編集' : '新規登録'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">名前</Label>
                <Input id="name" name="name" value={form.name} onChange={handleChange} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kana">ふりがな</Label>
                <Input id="kana" name="kana" value={form.kana} onChange={handleChange} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phoneNumber">電話番号</Label>
                <Input
                  id="phoneNumber"
                  name="phoneNumber"
                  value={form.phoneNumber}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">メールアドレス</Label>
                <Input id="email" name="email" value={form.email} onChange={handleChange} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">住所</Label>
                <Input id="address" name="address" value={form.address} onChange={handleChange} />
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit">{editindId !== null ? '更新する' : '登録する'}</Button>
                {editindId !== null && (
                  <Button type="button" variant="outline" onClick={handleCancelEdit}>
                    キャンセル
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">連絡先一覧</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              name="keyword"
              placeholder="名前・ふりがなで検索"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="max-w-sm"
            />
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名前</TableHead>
                    <TableHead>ふりがな</TableHead>
                    <TableHead>電話番号</TableHead>
                    <TableHead>メールアドレス</TableHead>
                    <TableHead>住所</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contacts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        連絡先がありません
                      </TableCell>
                    </TableRow>
                  ) : (
                    contacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell className="font-medium">{contact.name}</TableCell>
                        <TableCell>{contact.kana}</TableCell>
                        <TableCell>{contact.phoneNumber}</TableCell>
                        <TableCell>{contact.email}</TableCell>
                        <TableCell>{contact.address}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button variant="outline" size="sm" onClick={() => handleEditClick(contact)}>
                            編集
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(contact.id)}
                          >
                            削除
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default App;

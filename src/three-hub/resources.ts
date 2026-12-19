export const categories = [
  { id: 'learn', label: '学ぶ', caption: 'GUIDES' },
  { id: 'reference', label: '調べる', caption: 'REFERENCE' },
  { id: 'example', label: '作例を見る', caption: 'EXAMPLES' },
  { id: 'tool', label: 'ツール', caption: 'TOOLS' },
  { id: 'library', label: 'ライブラリ', caption: 'LIBRARIES' },
] as const;
export interface Resource {
  id: string; name: string; description: string; url: string;
  category: typeof categories[number]['id']; tags: string[];
  sourceRefs: string[]; checkedAt: string;
}
const entry = (id: string, name: string, category: Resource['category'], url: string, description: string, tags: string[]): Resource =>
  ({ id, name, category, url, description, tags, sourceRefs: [url], checkedAt: '2026-09-28' });
export const resources: Resource[] = [
  entry('manual', 'Three.js Manual', 'learn', 'https://threejs.org/manual/', 'Three.js の考え方を順に学ぶ公式マニュアル。最初のシーンを作るときや、基礎に立ち返りたいときの入口に。', ['公式', '入門', 'JavaScript']),
  entry('docs', 'Three.js Docs', 'reference', 'https://threejs.org/docs/', 'カメラ、ジオメトリ、マテリアルなどの API を確認する公式リファレンス。実装中にクラスの使い方を調べたいときに。', ['公式', 'API', 'リファレンス']),
  entry('examples', 'Three.js Examples', 'example', 'https://threejs.org/examples/', 'Three.js で作られた公式サンプルの一覧。描画表現を見比べながら、作りたいものに近い実装の手がかりを探せる。', ['公式', 'デモ', 'WebGL', 'WebGPU']),
  entry('editor', 'Three.js Editor', 'tool', 'https://threejs.org/editor/', 'ブラウザで使える公式のシーンエディタ。オブジェクトを配置して、3D シーンの構成を視覚的に試すためのツール。', ['公式', 'エディタ', 'シーン']),
  entry('fiber', 'React Three Fiber', 'library', 'https://github.com/pmndrs/react-three-fiber', 'React のコンポーネントとして Three.js のシーンを組み立てるレンダラー。React アプリの状態と 3D 表示をつなぎたいときに。', ['React', 'JSX', 'シーン']),
  entry('drei', 'Drei', 'library', 'https://github.com/pmndrs/drei', 'React Three Fiber 向けのヘルパー集。よく使うシーンの部品や操作を再利用し、表現を組み立てる作業を助ける。', ['React', 'ヘルパー', 'コンポーネント']),
  entry('postprocessing', 'React Postprocessing', 'library', 'https://github.com/pmndrs/react-postprocessing', 'React Three Fiber でポストプロセスを扱うためのライブラリ。描画したシーンに画面全体のエフェクトを加えたいときに。', ['React', 'エフェクト', 'ポストプロセス']),
  entry('source', 'Three.js Repository', 'reference', 'https://github.com/mrdoob/three.js', 'Three.js 本体のソースコードと開発情報。実装の詳細を読んだり、変更内容や報告済みの問題を確認したりする入口。', ['公式', 'GitHub', 'ソースコード']),
  entry('wiki', 'Three.js Wiki', 'learn', 'https://github.com/mrdoob/three.js/wiki', '公式リポジトリに付属する Wiki。関連資料や開発にまつわる情報をたどり、マニュアルの先を調べるための入口。', ['公式', 'Wiki', '学習']),
];
export function normalize(value: string): string { return value.normalize('NFKC').toLowerCase().trim(); }
export function filterResources(items: Resource[], query: string, category: string): Resource[] {
  const needle = normalize(query);
  return items.filter(r => (category === 'all' || r.category === category) && normalize([r.name, r.description, ...r.tags].join(' ')).includes(needle));
}

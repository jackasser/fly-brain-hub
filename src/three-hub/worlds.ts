import evidence from './evidence.json' with { type: 'json' };
import { previewImages } from './portal-preview';
export const worldCategories = [
  { id: 'explore', label: '探索する' }, { id: 'nature', label: '自然に浸る' },
  { id: 'create', label: 'つくる' }, { id: 'game', label: '冒険する' },
] as const;
export type WorldCategory = typeof worldCategories[number]['id'];
type Evidence = typeof evidence.bruno;
export interface World {
  id: string; name: string; subtitle: string; description: string; url: string;
  category: WorldCategory; color: string; scene: 'city' | 'forest' | 'water' | 'mountain' | 'road' | 'elements' | 'town';
  controls: string; note: string; tags: string[]; kind:'x'|'original'|'link'; evidence: Evidence|null; post: string; sourceRefs: string[];
  preview: {url:string;width:number;height:number;post:string;credit:string};
}
function world(id: keyof typeof evidence, data: Omit<World, 'id' | 'kind' | 'evidence' | 'post' | 'sourceRefs' | 'preview'>): World {
  const proof = evidence[id];
  const preview={...previewImages[id],post:proof.post,credit:`X / @${proof.handle}`};
  return { id, ...data, kind:'x', preview, evidence: proof, post: proof.post, sourceRefs: [data.url, proof.post, proof.source, preview.url] };
}
export const worlds: World[] = [
  world('summer', { name: 'Summer Afternoon', subtitle: 'あの夏の、続きへ。', category: 'nature', color: '#a8e79b', scene: 'forest', url: 'https://summer-afternoon.vlucendo.com/', description: 'やわらかな光が差す小さな世界を歩く。目的地を急がず、草や木、水辺を眺めて過ごす夏の午後。', controls: 'キーボード / タッチ', note: '音のある作品です。音量は作品側で調整できます。', tags: ['散歩', '自然', 'リラックス'] }),
  world('bruno', { name: 'Bruno’s World', subtitle: '寄り道が、目的地になる。', category: 'explore', color: '#facb80', scene: 'city', url: 'https://bruno-simon.com/', description: '小さな車を走らせて、作者の作品や遊びを見つけるポートフォリオ。展示を見るだけでなく、自分でその世界に入り込める。', controls: 'WASD / 矢印 / タッチ', note: '操作方法や描画品質は作品内のメニューで確認できます。', tags: ['車', '探索', '遊び場'] }),
  world('clearwater', { name: 'Clearwater', subtitle: '水面に、触れる。', category: 'nature', color: '#74dfde', scene: 'water', url: 'https://aureliengmz.github.io/clearwater/', description: '透き通った水を眺め、触って波紋を広げるリアルタイムの水面実験。ドラッグで視点を変えながら光の表情を楽しめる。', controls: 'ドラッグ / 水面をタップ', note: '描画性能は端末とブラウザによって異なります。', tags: ['水', '波紋', 'リラックス'] }),
  world('arkenfall', { name: 'Arkenfall', subtitle: 'まだ見ぬ大地が、呼んでいる。', category: 'game', color: '#bc9afc', scene: 'mountain', url: 'https://arkenfall.site/', description: 'ブラウザで開くアクションの世界。地形を探索し、敵と向き合いながら、荒れた谷から塔を目指す。', controls: '作品内の操作ガイドを確認', note: 'キーボードのあるPCでの体験がおすすめです。', tags: ['冒険', 'オープンワールド', 'ゲーム'] }),
  world('hop-earth', { name: 'Hop.Earth', subtitle: '地球の道を、走ろう。', category: 'explore', color: '#93baff', scene: 'road', url: 'https://hop.earth/', description: '地図データから生まれる街や道路を車で巡る世界。実在する場所を、地図を見る感覚から運転する体験へ変える。', controls: '作品内で場所と操作を選択', note: '地形や道路の読込にネットワーク接続を使います。', tags: ['地球', '車', '街', '地図'] }),
  world('infinite-craft', { name: 'Infinite Craft', subtitle: '四つの要素から、無限へ。', category: 'create', color: '#ffd49b', scene: 'elements', url: 'https://neal.fun/infinite-craft/', description: '水・火・風・土を組み合わせ、新しいものを発見していく2Dの創造空間。思いがけない組み合わせから自分だけの世界が広がる。', controls: '要素をドラッグして合成', note: '3Dではない、ブラウザの2D作品です。', tags: ['2D', '創造', '合成', 'サンドボックス'] }),
  world('townscaper', { name: 'Townscaper', subtitle: '海の上に、きみの街を。', category: 'create', color: '#f4aebd', scene: 'town', url: 'https://oskarstalberg.com/Townscaper/', description: '海の上に色鮮やかな家を積み、小さな街を育てる建築のおもちゃ。クリックを重ねながら、路地や屋根の形を楽しむWebデモ。', controls: 'マウス / PC向け', note: '公式Web版はモバイル非対応です。PCで開いてください。', tags: ['建築', '街', 'Unity', 'Webデモ'] }),
  world('slow-roads', {"name":"Slow Roads","subtitle":"行き先のない、ドライブ。","category":"nature","color":"#adcf9b","scene":"road","url":"https://slowroads.io/","description":"丘を越え、カーブを曲がり、生成される景色の中を走り続ける。勝ち負けを離れて、道そのものを楽しむドライブ空間。","controls":"キーボード / 作品内の操作ガイド","note":"PCでの操作がおすすめです。描画設定は作品側で調整できます。","tags":["車","道路","自然","ドライブ"]}),
  world('token-town', {"name":"Token Town","subtitle":"データが、小さな街になる。","category":"explore","color":"#f5bb85","scene":"town","url":"https://sael.net/token-town/","description":"AIの利用状況を、お店と行き交う人々の姿で眺める街。時間帯や視点を変え、灯りや人の流れを楽しめる。","controls":"左右キー / 画面内の視点・時間操作","note":"人混みはデータの表現です。数値の意味や取得時点は作品内の説明をご覧ください。","tags":["街","データ","夜景","ミニチュア"]}),
  world('size-of-life', {"name":"Size of Life","subtitle":"小さな生命から、巨大な生命へ。","category":"explore","color":"#97cdb5","scene":"forest","url":"https://neal.fun/size-of-life/","description":"生き物の大きさをたどりながら、生命のスケールを旅する図鑑。絵と音楽を味わい、普段は比べられない姿を見渡せる。","controls":"スクロール / タッチ","note":"音のある作品です。イラストはJulius Csotonyiによるものです。","tags":["生命","生き物","図鑑","2D","大きさ"]}),
  world('wiki-spy', {"name":"Wiki Spy","subtitle":"知らないものに、出会う旅。","category":"explore","color":"#b8b3fa","scene":"elements","url":"https://neal.fun/wiki-spy/","description":"画像の集まる空間で、乗り物や動物などを探す探索作品。気になったものからWikipediaへ進み、偶然の発見を広げていく。","controls":"検索 / クリック / Shuffle","note":"解説を読むとWikipediaへ移動します。","tags":["画像","探索","百科事典","発見"]}),
  world('unusual-suspects', {"name":"Unusual Suspects","subtitle":"証言から、顔を描こう。","category":"game","color":"#ebae92","scene":"elements","url":"https://neal.fun/unusual-suspects/","description":"目撃者の話を手がかりに、容疑者の似顔絵を描くゲーム。線や色で想像した姿を形にし、答えとの違いを楽しもう。","controls":"マウス / タッチで描画","note":"証言は英語です。描いた絵を確定して次の事件へ進みます。","tags":["お絵描き","推理","2D","ゲーム"]}),
  world('design-iphone', {"name":"Design the Next iPhone","subtitle":"ありえない道具を、つくろう。","category":"create","color":"#a7c8ff","scene":"elements","url":"https://neal.fun/design-the-next-iphone/","description":"カメラやボタン、思いがけない部品を組み合わせる3Dの工作場。色や配置を変えて、自分だけの奇妙なスマートフォンを完成させる。","controls":"部品をドラッグ＆ドロップ","note":"Neal Agarwalによる遊びの作品です。実際の製品購入ページではありません。","tags":["3D","工作","創造","デザイン"]}),
 {id:'heisei-home',kind:'original',name:'あの日の、午後。',subtitle:'小さなぼくの、大きな日常。',description:'2000年前後の平成の家を、3歳の目線で過ごす生活ゲーム。ごはん、トイレ、おひるね。届かないところは、おとなと一緒に。',url:'/worlds/heisei-home/',category:'game',color:'#e0c59a',scene:'town',controls:'WASD / ドラッグ / タッチ / 行き先ボタン',note:'架空の家庭を描いたオリジナル作品です。目線や生活の数値は演出用です。',tags:['平成','家','こども','生活','オリジナル'],evidence:null,post:'/worlds/heisei-home/#home-sources',sourceRefs:['/worlds/heisei-home/','/worlds/heisei-home/#home-sources'],preview:{url:'/previews/heisei-home.png',width:1440,height:1000,post:'/worlds/heisei-home/#home-sources',credit:'OTHERWORLD / オリジナル作品'}},
 {id:'hyakkaten',kind:'link',name:'つむぎや百貨店',subtitle:'地下の売り場から、屋上遊園地へ。',description:'食品・贈答品の売り場と屋上遊園地を歩く、ブラウザ3Dの百貨店。のりものや商品に触れながら、お店の中を探検する試作です。',url:'https://hyakkaten.tsumugiya-it.com/',category:'explore',color:'#dcae98',scene:'city',controls:'作品内の操作ガイドを確認',note:'ご指定のリンクです。Xの話題性を確認した作品とは別枠で掲載しています。',tags:['百貨店','買い物','遊園地','つむぎや'],evidence:null,post:'https://hyakkaten.tsumugiya-it.com/',sourceRefs:['https://hyakkaten.tsumugiya-it.com/'],preview:{url:'/previews/hyakkaten.png',width:1440,height:1000,post:'https://hyakkaten.tsumugiya-it.com/',credit:'つむぎや百貨店 / サイトの画面'}},
];
const snapshotDate = Math.max(...worlds.flatMap(w => w.evidence?[Date.parse(w.evidence.observedAt)]:[]));
export const isRecent = (w: World) => !!w.evidence && snapshotDate - Date.parse(w.evidence.postedAt) <= 30 * 86400000;
export const worldAuthor=(w:World)=>w.evidence?`X / @${w.evidence.handle}`:w.kind==='original'?'OTHERWORLD ORIGINAL':'ご指定のリンク';
export const worldPeriod=(w:World)=>w.kind==='original'?'オリジナル作品':w.kind==='link'?'指定リンク':isRecent(w)?'最近の投稿':'過去に広まった世界';
export const previewLabel=(w:World)=>w.kind==='x'?'X投稿のプレビュー画像':'作品のプレビュー画像';
export function filterWorlds(query: string, category: string, period: string): World[] {
  const normalize = (s: string) => s.normalize('NFKC').trim().toLowerCase();
  const q = normalize(query);
  return worlds.filter(w => (category === 'all' || w.category === category)
    && (period === 'all' || period==='original'&&w.kind==='original' || period==='link'&&w.kind==='link' || w.kind==='x'&&(period==='recent'&&isRecent(w)||period==='archive'&&!isRecent(w)))
    && normalize([w.name, w.subtitle, w.description, w.evidence?.author||'', ...w.tags].join(' ')).includes(q));
}
export const wrapIndex = (index: number, length: number) => length > 0 ? ((index % length) + length) % length : 0;
export const restoreWorld = (id: string | null) => Math.max(0, worlds.findIndex(w => w.id === id));

// One row per message. French, English, German, Spanish, Russian, Japanese.
export const languages = ["fr", "en", "de", "es", "ru", "ja"];
export const messages = new Map(
  `Langue|Language|Sprache|Idioma|Язык|言語
Mon skin|My skin|Mein Skin|Mi skin|Мой скин|マイスキン
Nom du skin|Skin name|Skinname|Nombre de la skin|Название скина|スキン名
Nouveau|New|Neu|Nueva|Создать|新規
Nouveau skin|New skin|Neuer Skin|Nueva skin|Новый скин|新しいスキン
Ouvrir|Open|Öffnen|Abrir|Открыть|開く
Ouvrir un skin, un projet ou un PNG|Open a skin, project or PNG|Skin, Projekt oder PNG öffnen|Abrir una skin, un proyecto o un PNG|Открыть скин, проект или PNG|スキン、プロジェクト、PNG を開く
Projet|Project|Projekt|Proyecto|Проект|プロジェクト
Enregistrer le projet avec ses calques|Save project with layers|Projekt mit Ebenen speichern|Guardar proyecto con capas|Сохранить проект со слоями|レイヤー付きで保存
Exporter|Export|Exportieren|Exportar|Экспорт|書き出し
Exporter en .smskin|Export as .smskin|Als .smskin exportieren|Exportar a .smskin|Экспорт в .smskin|.smskin で書き出す
Annuler (Ctrl+Z)|Undo (Ctrl+Z)|Rückgängig (Ctrl+Z)|Deshacer (Ctrl+Z)|Отменить (Ctrl+Z)|元に戻す (Ctrl+Z)
Rétablir (Ctrl+Y)|Redo (Ctrl+Y)|Wiederholen (Ctrl+Y)|Rehacer (Ctrl+Y)|Повторить (Ctrl+Y)|やり直す (Ctrl+Y)
Taille|Size|Größe|Tamaño|Размер|サイズ
Opacité|Opacity|Deckkraft|Opacidad|Непрозрачность|不透明度
Aide|Help|Hilfe|Ayuda|Справка|ヘルプ
Mixte|Split|Geteilt|Mixta|Оба вида|分割
Afficher ou masquer le casque|Toggle helmet|Helm ein- oder ausblenden|Mostrar u ocultar el casco|Показать или скрыть шлем|ヘルメットの表示切替
Écarter les bras|Spread arms|Arme ausbreiten|Separar los brazos|Развести руки|腕を広げる
Éclairage de nuit|Night lighting|Nachtlicht|Iluminación nocturna|Ночное освещение|夜間照明
Tracé UV sur la texture|Show UV wireframe|UV-Gitter anzeigen|Mostrar malla UV|Показать UV-сетку|UV ワイヤーを表示
Recentrer (R)|Reset view (R)|Ansicht zurücksetzen (R)|Centrar (R)|Сбросить вид (R)|視点をリセット (R)
Réduire|Zoom out|Verkleinern|Alejar|Уменьшить|縮小
Agrandir|Zoom in|Vergrößern|Acercar|Увеличить|拡大
Clic droit · Rotation　 /　 Molette · Zoom|Right drag · Rotate　 /　 Wheel · Zoom|Rechts ziehen · Drehen　 /　 Mausrad · Zoom|Botón derecho · Girar　 /　 Rueda · Zoom|ПКМ · Вращение　 /　 Колесо · Масштаб|右ドラッグ · 回転　 /　 ホイール · ズーム
Clic droit · Déplacer　 /　 Molette · Zoom|Right drag · Pan　 /　 Wheel · Zoom|Rechts ziehen · Verschieben　 /　 Mausrad · Zoom|Botón derecho · Mover　 /　 Rueda · Zoom|ПКМ · Сдвиг　 /　 Колесо · Масштаб|右ドラッグ · 移動　 /　 ホイール · ズーム
Chargement du personnage…|Loading character…|Figur wird geladen…|Cargando personaje…|Загрузка персонажа…|キャラクターを読み込み中…
Couleur|Color|Farbe|Color|Цвет|色
Texture|Texture|Textur|Textura|Текстура|テクスチャ
Calques|Layers|Ebenen|Capas|Слои|レイヤー
Pipette (I)|Eyedropper (I)|Pipette (I)|Cuentagotas (I)|Пипетка (I)|スポイト (I)
Code hexadécimal|Hex code|Hex-Code|Código hexadecimal|HEX-код|カラーコード
Renommer le calque|Rename layer|Ebene umbenennen|Renombrar capa|Переименовать слой|レイヤー名を変更
Nom du calque|Layer name|Ebenenname|Nombre de capa|Имя слоя|レイヤー名
Annuler|Cancel|Abbrechen|Cancelar|Отмена|キャンセル
Valider|Apply|Übernehmen|Aplicar|Применить|適用
Palette temporaire · stockage indisponible|Temporary palette · storage unavailable|Temporäre Palette · Speicher nicht verfügbar|Paleta temporal · almacenamiento no disponible|Временная палитра · хранилище недоступно|一時パレット · 保存できません
Retirer de la palette|Remove from palette|Aus Palette entfernen|Quitar de la paleta|Убрать из палитры|パレットから削除
Ajouter à la palette|Add to palette|Zur Palette hinzufügen|Añadir a la paleta|Добавить в палитру|パレットに追加
Exporter la texture active en PNG|Export active texture as PNG|Aktive Textur als PNG exportieren|Exportar textura activa a PNG|Экспорт текстуры в PNG|現在のテクスチャを PNG で書き出す
Corps|Body|Körper|Cuerpo|Тело|体
Casque|Helmet|Helm|Casco|Шлем|ヘルメット
Diffuse|Diffuse|Diffus|Difusa|Цвет|拡散色
Émission|Emission|Emission|Emisión|Свечение|発光
Dupliquer|Duplicate|Duplizieren|Duplicar|Дублировать|複製
Ajouter un calque|Add layer|Ebene hinzufügen|Añadir capa|Добавить слой|レイヤーを追加
Opacité du calque|Layer opacity|Ebenendeckkraft|Opacidad de capa|Непрозрачность слоя|レイヤーの不透明度
Monter|Move up|Nach oben|Subir|Выше|上へ
Descendre|Move down|Nach unten|Bajar|Ниже|下へ
Supprimer|Delete|Löschen|Eliminar|Удалить|削除
Calque|Layer|Ebene|Capa|Слой|レイヤー
Base|Base|Basis|Base|Основа|ベース
Visibilité|Visibility|Sichtbarkeit|Visibilidad|Видимость|表示切替
Initialisation|Starting|Initialisierung|Iniciando|Запуск|初期化中
Enregistré localement|Saved locally|Lokal gespeichert|Guardado localmente|Сохранено локально|ローカルに保存済み
Stockage plein · téléchargez le projet|Storage full · download project|Speicher voll · Projekt herunterladen|Sin espacio · descarga el proyecto|Нет места · скачайте проект|容量不足 · プロジェクトをダウンロード
Ouverture impossible|Cannot open file|Öffnen fehlgeschlagen|No se puede abrir|Не удалось открыть|ファイルを開けません
Maximum 32 calques|32 layers maximum|Maximal 32 Ebenen|Máximo de 32 capas|Максимум 32 слоя|最大 32 レイヤー
PNG attendu en|Expected PNG size|Erwartete PNG-Größe|Tamaño PNG requerido|Требуемый размер PNG|PNG の必要サイズ
Projet invalide|Invalid project|Ungültiges Projekt|Proyecto no válido|Неверный проект|無効なプロジェクト
Calques invalides|Invalid layers|Ungültige Ebenen|Capas no válidas|Неверные слои|無効なレイヤー構成
Calque invalide|Invalid layer|Ungültige Ebene|Capa no válida|Неверный слой|無効なレイヤー
Fichier trop volumineux|File too large|Datei zu groß|Archivo demasiado grande|Файл слишком большой|ファイルが大きすぎます
Format invalide|Invalid format|Ungültiges Format|Formato no válido|Неверный формат|無効な形式
Crayon|Pencil|Stift|Lápiz|Карандаш|鉛筆
Gomme|Eraser|Radierer|Borrador|Ластик|消しゴム
Remplissage|Fill|Füllen|Rellenar|Заливка|塗りつぶし
Pipette|Eyedropper|Pipette|Cuentagotas|Пипетка|スポイト
Ligne|Line|Linie|Línea|Линия|直線
Rectangle|Rectangle|Rechteck|Rectángulo|Прямоугольник|長方形
Déplacer|Pan|Verschieben|Mover|Сдвиг|移動
Dessinez cette forme sur la texture 2D|Draw this shape in 2D|Diese Form in 2D zeichnen|Dibuja esta forma en 2D|Рисуйте эту фигуру в 2D|この図形は 2D で描いてください
Calque masqué|Layer hidden|Ebene ausgeblendet|Capa oculta|Слой скрыт|非表示のレイヤーです
3D indisponible · édition 2D active|3D unavailable · editing in 2D|3D nicht verfügbar · 2D aktiv|3D no disponible · edición en 2D|3D недоступно · режим 2D|3D が使えないため 2D に切り替えました
Brouillon illisible|Cannot read draft|Entwurf nicht lesbar|Borrador ilegible|Не удалось прочитать черновик|下書きを読めません
Brouillon illisible · nouveau skin|Unreadable draft · new skin|Entwurf unlesbar · neuer Skin|Borrador ilegible · nueva skin|Ошибка черновика · новый скин|下書きの読み込み失敗 · 新規スキン
Guide de SkinCreator|SkinCreator guide|SkinCreator-Handbuch|Guía de SkinCreator|Руководство SkinCreator|SkinCreator ガイド
Fermer|Close|Schließen|Cerrar|Закрыть|閉じる
Rechercher dans le guide|Search the guide|Im Handbuch suchen|Buscar en la guía|Поиск по руководству|ガイドを検索
Aucun résultat|No results|Keine Treffer|Sin resultados|Ничего не найдено|結果なし
Licences|Licenses|Lizenzen|Licencias|Лицензии|ライセンス
Raccourcis|Shortcuts|Tastenkürzel|Atajos|Клавиши|ショートカット
Essayer|Try it|Ausprobieren|Probar|Попробовать|試す
Déposez un fichier|Drop a file|Datei ablegen|Suelta un archivo|Перетащите файл|ファイルをドロップ
Export pour le jeu|Game export|Spielexport|Exportar al juego|Для игры|ゲーム用に書き出す
Exporter uniquement les quatre PNG standard|Export only the four standard PNGs|Nur die vier Standard-PNGs exportieren|Exportar solo los cuatro PNG estándar|Экспортировать только четыре стандартных PNG|標準 PNG 4 枚だけを書き出す`
    .split("\n")
    .map((line) => {
      const row = line.split("|");
      return [row[0], row];
    }),
);

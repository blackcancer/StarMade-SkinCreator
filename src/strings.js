// One row per message. French, English, German, Spanish, Russian, Japanese.
export const languages = ["fr", "en", "de", "es", "ru", "ja"];
export const messages = new Map(
  `Résolution en mouvement|Playback resolution|Auflösung bei Bewegung|Resolución en movimiento|Разрешение в движении|再生時の解像度
Terminer|Finish|Fertig|Finalizar|Завершить|完了
Parcours guidés|Guided tutorials|Geführte Übungen|Tutoriales guiados|Пошаговые уроки|ガイド付き練習
Choisissez un parcours. Après chaque illustration, cliquez sur Essayer, pratiquez dans votre projet puis passez à l’étape suivante.|Choose a tutorial. After each illustration, click Try it, practise in your project and go to the next step.|Wähle eine Übung. Klicke nach jedem Bild auf „Ausprobieren“, übe in deinem Projekt und gehe zum nächsten Schritt.|Elige un tutorial. Tras cada ilustración, pulsa Probar, practica en tu proyecto y pasa al siguiente paso.|Выберите урок. После каждой иллюстрации нажмите «Попробовать», потренируйтесь в своём проекте и перейдите к следующему шагу.|練習を選びます。各イラストを見て「試す」を押し、プロジェクトで練習してから次の手順へ進んでください。
Rapport technique|Technical report|Technischer Bericht|Informe técnico|Технический отчёт|技術レポート
Sujet|Topic|Thema|Tema|Тема|項目
Ce fichier ne contient ni nom ni texture. Vérifiez le contenu avant de le joindre à votre retour. Aucun envoi automatique.|This file contains no names or textures. Review it before attaching it to feedback. Nothing is sent automatically.|Die Datei enthält keine Namen oder Texturen. Prüfe den Inhalt vor dem Anhängen an dein Feedback. Kein automatischer Versand.|Este archivo no incluye nombres ni texturas. Revísalo antes de adjuntarlo a tus comentarios. No se envía automáticamente.|В файле нет имён и текстур. Проверьте его перед отправкой с отзывом. Автоматической отправки нет.|名前やテクスチャは含まれません。内容を確認してからフィードバックに添付してください。自動送信はされません。
Référence des commandes|Command reference|Befehlsreferenz|Referencia de comandos|Справочник команд|コマンド一覧
Agrandir la capture|Enlarge screenshot|Bild vergrößern|Ampliar captura|Увеличить снимок|画像を拡大
Précédent|Previous|Zurück|Anterior|Назад|前へ
Suivant|Next|Weiter|Siguiente|Далее|次へ
Teinte|Hue|Farbton|Tono|Тон|色相
Palette et pipette|Palette and eyedropper|Palette und Pipette|Paleta y cuentagotas|Палитра и пипетка|パレットとスポイト
Formes géométriques|Geometric shapes|Geometrische Formen|Formas geométricas|Геометрические фигуры|図形
Dégradés|Gradients|Verläufe|Degradados|Градиенты|グラデーション
Matières et effets|Materials and effects|Materialien und Effekte|Materiales y efectos|Материалы и эффекты|質感と効果
Groupes, masques et fusion|Groups, masks and blending|Gruppen, Masken und Mischmodi|Grupos, máscaras y mezcla|Группы, маски и смешивание|グループ、マスクと合成
Bibliothèque et historique|Library and history|Bibliothek und Verlauf|Biblioteca e historial|Библиотека и история|ライブラリと履歴
Fichier|File|Datei|Archivo|Файл|ファイル
Édition|Edit|Bearbeiten|Edición|Правка|編集
3D|3D|3D|3D|3D|3D
2D|2D|2D|2D|2D|2D
↻ 90°|↻ 90°|↻ 90°|↻ 90°|↻ 90°|↻ 90°
Personnage|Character|Figur|Personaje|Персонаж|キャラクター
Paramètres|Settings|Einstellungen|Ajustes|Настройки|設定
Afficher ou masquer le ruban|Show or hide ribbon|Menüband ein- oder ausblenden|Mostrar u ocultar la cinta|Показать или скрыть ленту|リボンの表示切替
Enregistrer|Save|Speichern|Guardar|Сохранить|保存
Premiers pas|Getting started|Erste Schritte|Primeros pasos|Первые шаги|はじめに
Peinture|Painting|Malen|Pintura|Рисование|ペイント
Sélection|Selection|Auswahl|Selección|Выделение|選択
Scène|Scene|Szene|Escena|Сцена|シーン
Atelier|Workspace|Arbeitsbereich|Espacio de trabajo|Рабочая область|作業環境
Outils|Tools|Werkzeuge|Herramientas|Инструменты|ツール
Outil|Tool|Werkzeug|Herramienta|Инструмент|ツール
Remplacer la couleur|Replace color|Farbe ersetzen|Sustituir color|Заменить цвет|色の置換
Tampon|Clone stamp|Kopierstempel|Clonar|Штамп|コピースタンプ
Dégradé linéaire|Linear gradient|Linearer Verlauf|Degradado lineal|Линейный градиент|線形グラデーション
Dégradé radial|Radial gradient|Radialer Verlauf|Degradado radial|Радиальный градиент|円形グラデーション
Éclaircir|Lighten|Aufhellen|Aclarar|Осветлить|明るく
Assombrir|Darken|Abdunkeln|Oscurecer|Затемнить|暗く
Désaturer|Desaturate|Entsättigen|Desaturar|Обесцветить|彩度を下げる
Polyligne|Polyline|Linienzug|Polilínea|Ломаная|折れ線
Relier au départ|Close path|Pfad schließen|Cerrar trazado|Замкнуть|閉じる
Retirer le dernier point|Remove last point|Letzten Punkt entfernen|Quitar último punto|Убрать последнюю точку|最後の点を削除
Cliquez pour ajouter des points. Double-clic ou Entrée pour terminer, Échap pour annuler.|Click to add points. Double-click or press Enter to finish, Escape to cancel.|Punkte mit Klick setzen. Doppelklick oder Eingabe zum Abschließen, Esc zum Abbrechen.|Añade puntos con clics. Doble clic o Intro para terminar, Esc para cancelar.|Щелчок добавляет точку. Двойной щелчок или Enter завершает, Esc отменяет.|クリックで点を追加。ダブルクリックまたは Enter で確定、Esc で取り消します。
Matière|Material|Material|Material|Материал|素材
Grain|Grain|Körnung|Grano|Зерно|粒子
Métal brossé|Brushed metal|Gebürstetes Metall|Metal cepillado|Шлифованный металл|ヘアライン金属
Textile tissé|Woven fabric|Gewebe|Tejido|Ткань|織物
Emblèmes de faction|Faction emblems|Fraktionswappen|Emblemas de facción|Эмблемы фракций|勢力の紋章
Flotte|Fleet|Flotte|Flota|Флот|艦隊
Guilde|Guild|Gilde|Gremio|Гильдия|ギルド
Alliance|Alliance|Allianz|Alianza|Альянс|同盟
Déplacer le panneau|Move panel|Leiste verschieben|Mover panel|Перетащить панель|パネルを移動
Rattacher le panneau|Dock panel|Leiste andocken|Acoplar panel|Закрепить панель|パネルを固定
Bruit|Noise|Rauschen|Ruido|Шум|ノイズ
Ellipse|Ellipse|Ellipse|Elipse|Эллипс|楕円
Cercle|Circle|Kreis|Círculo|Круг|円
Polygone|Polygon|Vieleck|Polígono|Многоугольник|多角形
Motifs|Patterns|Muster|Patrones|Узоры|パターン
Choisissez la source au clic droit ou avec le bouton ci-dessous.|Right-click or use the button below to set the source.|Quelle per Rechtsklick oder Schaltfläche wählen.|Elige el origen con clic derecho o con el botón.|Выберите источник правой кнопкой или кнопкой ниже.|右クリックまたは下のボタンでコピー元を指定します。
Définir la source|Set source|Quelle wählen|Fijar origen|Задать источник|コピー元を設定
Forme|Shape|Form|Forma|Форма|形状
Carré|Square|Quadrat|Cuadrado|Квадрат|四角
Rond|Round|Rund|Redondo|Круглая|丸
Personnalisé|Custom|Eigene|Personalizado|Своя|カスタム
Dureté|Hardness|Härte|Dureza|Жёсткость|硬さ
Hauteur|Height|Höhe|Altura|Высота|高さ
Seconde couleur|Second color|Zweitfarbe|Segundo color|Второй цвет|副色
Tolérance|Tolerance|Toleranz|Tolerancia|Допуск|許容値
Intensité|Strength|Stärke|Intensidad|Сила|強さ
Côtés|Sides|Seiten|Lados|Стороны|辺の数
Bandes|Stripes|Streifen|Franjas|Полосы|縞
Étoile|Star|Stern|Estrella|Звезда|星
Blason|Crest|Wappen|Escudo|Герб|紋章
Ailes|Wings|Flügel|Alas|Крылья|翼
Insigne|Badge|Abzeichen|Insignia|Знак|バッジ
Chevrons|Chevrons|Winkel|Galones|Шевроны|山形
Surface|Surface|Oberfläche|Superficie|Поверхность|表面
Symétrie 3D|3D symmetry|3D-Symmetrie|Simetría 3D|3D-симметрия|3D 対称
Protéger hors UV|Protect outside UVs|Außerhalb UV sperren|Proteger fuera de UV|Защита вне UV|UV 外を保護
Voir les pixels inutilisés|Show unused pixels|Freie Pixel anzeigen|Ver píxeles sin usar|Свободные пиксели|未使用ピクセルを表示
Noms des zones UV|UV region names|UV-Bereiche benennen|Nombres de áreas UV|Названия зон UV|UV 領域名
Canaux|Channels|Kanäle|Canales|Каналы|チャンネル
Diffuse + émission|Diffuse + emission|Diffus + Emission|Difusa + emisión|Цвет + свечение|拡散色 + 発光
Alt + clic pour prélever une couleur.|Alt-click to sample a color.|Alt + Klick nimmt eine Farbe auf.|Alt + clic para tomar un color.|Alt + щелчок берёт цвет.|Alt + クリックで色を取得。
Lasso|Lasso|Lasso|Lazo|Лассо|投げ縄
Baguette|Magic wand|Zauberstab|Varita|Палочка|自動選択
Désélectionner|Deselect|Aufheben|Deseleccionar|Снять|選択解除
La baguette utilise la tolérance de peinture.|The wand uses paint tolerance.|Der Zauberstab nutzt die Maltoleranz.|La varita usa la tolerancia de pintura.|Палочка использует допуск рисования.|自動選択はペイントの許容値を使用します。
Copier|Copy|Kopieren|Copiar|Копировать|コピー
Couper|Cut|Ausschneiden|Cortar|Вырезать|切り取り
Coller|Paste|Einfügen|Pegar|Вставить|貼り付け
Transformation|Transform|Transformieren|Transformar|Преобразование|変形
Miroir X|Flip X|Spiegeln X|Espejo X|Отразить X|左右反転
Miroir Y|Flip Y|Spiegeln Y|Espejo Y|Отразить Y|上下反転
Échelle (%)|Scale (%)|Skalierung (%)|Escala (%)|Масштаб (%)|倍率 (%)
Redimensionner|Resize|Skalieren|Redimensionar|Изменить размер|サイズ変更
Créer une émission|Create emission|Leuchten erzeugen|Crear emisión|Создать свечение|発光を作成
Fusion|Blend|Modus|Fusión|Режим|合成
Normal|Normal|Normal|Normal|Обычный|通常
Multiplier|Multiply|Multiplizieren|Multiplicar|Умножение|乗算
Addition|Add|Addieren|Sumar|Сложение|加算
Superposition|Overlay|Überlagern|Superponer|Перекрытие|オーバーレイ
Écran|Screen|Negativ multiplizieren|Trama|Экран|スクリーン
Verrouiller|Lock layer|Sperren|Bloquear|Заблокировать|ロック
Calque verrouillé|Locked layer|Ebene gesperrt|Capa bloqueada|Слой заблокирован|ロックされたレイヤー
Verrouiller la transparence|Lock transparency|Transparenz sperren|Bloquear transparencia|Блокировать альфа-канал|透明度をロック
Masque|Mask|Maske|Máscara|Маска|マスク
Modifier le masque|Edit mask|Maske bearbeiten|Editar máscara|Изменить маску|マスク編集
Retirer le masque|Remove mask|Maske entfernen|Quitar máscara|Удалить маску|マスク削除
Crayon pour masquer, gomme pour révéler. Cliquez à nouveau pour terminer.|Pencil hides, eraser reveals. Click again to finish.|Stift verdeckt, Radierer zeigt. Erneut klicken zum Beenden.|El lápiz oculta y el borrador muestra. Pulsa de nuevo para terminar.|Карандаш скрывает, ластик открывает. Нажмите снова для завершения.|鉛筆で隠し、消しゴムで表示。再度押すと終了します。
Sélection multiple|Multi-select|Mehrfachauswahl|Selección múltiple|Выбор слоёв|複数選択
Cochez les calques à associer au calque actif. Glissez une ligne pour la déplacer.|Check layers to include with the active layer. Drag rows to reorder.|Weitere Ebenen markieren. Zum Sortieren Zeilen ziehen.|Marca las capas que acompañan a la activa. Arrastra para reordenar.|Отметьте слои вместе с активным. Перетаскивайте строки для сортировки.|現在のレイヤーと一緒に扱う行にチェックし、ドラッグで並べ替えます。
Grouper|Group|Gruppieren|Agrupar|Группа|グループ化
Dissocier|Ungroup|Auflösen|Desagrupar|Разделить|グループ解除
Visibilité du groupe|Group visibility|Gruppe anzeigen|Ver grupo|Видимость группы|グループの表示
Fusionner|Merge|Vereinen|Combinar|Объединить|結合
Vue|View|Ansicht|Vista|Вид|表示
Face|Front|Vorne|Frente|Спереди|正面
Dos|Back|Hinten|Atrás|Сзади|背面
Droite|Right|Rechts|Derecha|Справа|右
Gauche|Left|Links|Izquierda|Слева|左
Dessus|Top|Oben|Arriba|Сверху|上
Dessous|Bottom|Unten|Abajo|Снизу|下
Tête|Head|Kopf|Cabeza|Голова|頭
Torse|Torso|Rumpf|Torso|Туловище|胴体
Bras gauche|Left arm|Linker Arm|Brazo izq.|Левая рука|左腕
Bras droit|Right arm|Rechter Arm|Brazo der.|Правая рука|右腕
Jambe gauche|Left leg|Linkes Bein|Pierna izq.|Левая нога|左脚
Jambe droite|Right leg|Rechtes Bein|Pierna der.|Правая нога|右脚
Studio|Studio|Studio|Estudio|Студия|スタジオ
Éclairage|Lighting|Licht|Iluminación|Свет|照明
Crépuscule|Sunset|Abendrot|Atardecer|Закат|夕暮れ
Polaire|Arctic|Polar|Polar|Полярный|極地
Luminosité|Brightness|Helligkeit|Brillo|Яркость|明るさ
Animation|Animation|Animation|Animación|Анимация|アニメーション
Lecture|Play|Abspielen|Reproducir|Воспроизвести|再生
Rotation automatique|Auto-rotate|Automatisch drehen|Giro automático|Автовращение|自動回転
Parties du corps|Body parts|Körperteile|Partes del cuerpo|Части тела|部位
Isoler|Isolate|Isolieren|Aislar|Только|単独表示
Tout afficher|Show all|Alle zeigen|Mostrar todo|Показать всё|すべて表示
Bibliothèque|Library|Bibliothek|Biblioteca|Библиотека|ライブラリ
Ajouter à la bibliothèque|Add to library|Zur Bibliothek hinzufügen|Añadir a biblioteca|Добавить в библиотеку|ライブラリに追加
Ajouté à la bibliothèque|Added to library|Zur Bibliothek hinzugefügt|Añadido a biblioteca|Добавлено в библиотеку|ライブラリに追加しました
Versions|Versions|Versionen|Versiones|Версии|バージョン
Historique|History|Verlauf|Historial|История|履歴
Avant / après|Before / after|Vorher / nachher|Antes / después|До / после|変更前と変更後
Aucun élément|No items|Keine Einträge|Sin elementos|Нет записей|項目なし
Stockage indisponible|Storage unavailable|Speicher nicht verfügbar|Almacenamiento no disponible|Хранилище недоступно|保存できません
Vérifier le skin|Validate skin|Skin prüfen|Validar skin|Проверить скин|スキンを検証
Archive vérifiée|Archive verified|Archiv geprüft|Archivo verificado|Архив проверен|アーカイブ検証済み
Fichiers annexes|Extra files|Zusatzdateien|Archivos extra|Другие файлы|追加ファイル
Affichage|Display|Anzeige|Pantalla|Отображение|表示
Plein écran|Full screen|Vollbild|Pantalla completa|Во весь экран|全画面
Inverser les panneaux|Swap panels|Seiten tauschen|Intercambiar paneles|Поменять панели|パネルを入れ替え
Réinitialiser la disposition|Reset layout|Layout zurücksetzen|Restablecer diseño|Сбросить панели|配置をリセット
Réinitialiser les touches|Reset keys|Tasten zurücksetzen|Restablecer teclas|Сбросить клавиши|キーをリセット
Touche indisponible|Key unavailable|Taste nicht verfügbar|Tecla no disponible|Клавиша недоступна|使用できないキー
Panneaux|Panels|Bedienfelder|Paneles|Панели|パネル
Langue|Language|Sprache|Idioma|Язык|言語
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
Aide|Help|Hilfe|Ayuda|Помощь|ヘルプ
Mixte|Split|Geteilt|Mixta|Оба вида|分割
Afficher ou masquer le casque|Toggle helmet|Helm ein- oder ausblenden|Mostrar u ocultar el casco|Показать или скрыть шлем|ヘルメットの表示切替
Écarter les bras|Spread arms|Arme ausbreiten|Separar los brazos|Развести руки|腕を広げる
Éclairage de nuit|Night lighting|Nachtlicht|Iluminación nocturna|Ночное освещение|夜間照明
Tracé UV sur la texture|Show UV wireframe|UV-Gitter anzeigen|Mostrar malla UV|Показать UV-сетку|UV ワイヤーを表示
Recentrer|Reset view|Ansicht zurücksetzen|Centrar|Сбросить вид|視点をリセット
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
Exporter uniquement les quatre PNG standard|Export only the four standard PNGs|Nur die vier Standard-PNGs exportieren|Exportar solo los cuatro PNG estándar|Экспортировать только четыре стандартных PNG|標準 PNG 4 枚だけを書き出す
Tout sélectionner|Select all|Alles auswählen|Seleccionar todo|Выделить всё|すべて選択
Inverser|Invert|Umkehren|Invertir|Инвертировать|反転
Épaisseur (px)|Width (px)|Breite (px)|Ancho (px)|Толщина (пкс)|幅 (px)
Dilater|Expand|Erweitern|Expandir|Расширить|拡張
Éroder|Contract|Verkleinern|Contraer|Сжать|縮小
Contour intérieur|Inner stroke|Innenkontur|Borde interior|Внутренняя обводка|内側の境界線
Contour extérieur|Outer stroke|Außenkontur|Borde exterior|Внешняя обводка|外側の境界線
Transformation libre|Free transform|Frei transformieren|Transformación libre|Свободная трансформация|自由変形
Sélections nommées|Named selections|Benannte Auswahlen|Selecciones guardadas|Именованные выделения|保存した選択範囲
Nom de la sélection|Selection name|Auswahlname|Nombre de selección|Имя выделения|選択範囲名
Maximum 64 sélections|Maximum 64 selections|Maximal 64 Auswahlen|Máximo 64 selecciones|До 64 выделений|最大 64 個の選択範囲
Charger|Load|Laden|Cargar|Загрузить|読み込む
Soute · Isanth|Cargo hold · Isanth|Frachtraum · Isanth|Bodega · Isanth|Трюм · Isanth|貨物室 · Isanth
Salle · Trade Outpost|Trading hall · Trade Outpost|Handelshalle · Trade Outpost|Sala · Trade Outpost|Торговый зал · Trade Outpost|交易室 · Trade Outpost
Caméra|Camera|Kamera|Cámara|Камера|カメラ
Présentation|Presentation|Präsentation|Presentación|Презентация|プレゼンテーション
Quitter la présentation|Exit presentation|Präsentation beenden|Salir de la presentación|Завершить показ|プレゼンテーションを終了
Vue actuelle|Current view|Aktuelle Ansicht|Vista actual|Текущий вид|現在のビュー
Rendu PNG transparent|Transparent PNG render|Transparentes PNG|Render PNG transparente|PNG с прозрачным фоном|透過PNGを出力
Angle de rendu|Render angle|Aufnahmewinkel|Ángulo de renderizado|Ракурс рендера|レンダリング角度
Image précédente|Previous frame|Vorheriges Bild|Fotograma anterior|Предыдущий кадр|前のフレーム
Image suivante|Next frame|Nächstes Bild|Fotograma siguiente|Следующий кадр|次のフレーム
Position de lecture|Playback position|Wiedergabeposition|Posición de reproducción|Позиция воспроизведения|再生位置
Sélectionner les UV|Select UVs|UVs auswählen|Seleccionar UV|Выбрать UV|UVを選択
Vue éclatée|Exploded view|Explosionsansicht|Vista explosionada|Разнесённый вид|分解表示
Opacité 3D|3D opacity|3D-Deckkraft|Opacidad 3D|Непрозрачность 3D|3Dの不透明度
Courbe de Bézier|Bézier curve|Bézierkurve|Curva de Bézier|Кривая Безье|ベジェ曲線
Stabilisation|Stabilization|Stabilisierung|Estabilización|Стабилизация|手ぶれ補正
Pression du stylet|Pen pressure|Stiftdruck|Presión del lápiz|Нажим пера|筆圧
Désactivée|Off|Aus|Desactivada|Выкл.|オフ
Taille et opacité|Size and opacity|Größe und Deckkraft|Tamaño y opacidad|Размер и непрозрачность|サイズと不透明度
Départ, deux points de contrôle, arrivée. Entrée pour valider.|Start, two control points, end. Enter to apply.|Start, zwei Kontrollpunkte, Ende. Eingabe zum Bestätigen.|Inicio, dos puntos de control, final. Intro para aplicar.|Начало, две контрольные точки, конец. Enter для подтверждения.|始点、制御点2つ、終点の順に指定し、Enterで確定。
Texte|Text|Text|Texto|Текст|テキスト
Tampon PNG|PNG stamp|PNG-Stempel|Sello PNG|Штамп PNG|PNGスタンプ
Tampon PNG invalide|Invalid PNG stamp|Ungültiger PNG-Stempel|Sello PNG no válido|Недопустимый штамп PNG|無効なPNGスタンプ
Police|Font|Schriftart|Fuente|Шрифт|フォント
Gras|Bold|Fett|Negrita|Жирный|太字
Brosses enregistrées|Saved brushes|Gespeicherte Pinsel|Pinceles guardados|Сохранённые кисти|保存済みブラシ
Nom de la brosse|Brush name|Pinselname|Nombre del pincel|Название кисти|ブラシ名
Palettes|Palettes|Paletten|Paletas|Палитры|パレット
Couleurs récentes|Recent colors|Letzte Farben|Colores recientes|Недавние цвета|最近の色
Harmonies|Harmonies|Harmonien|Armonías|Гармонии|配色
Nuances|Shades|Abstufungen|Matices|Оттенки|色調
Nom de palette|Palette name|Palettenname|Nombre de paleta|Имя палитры|パレット名
Extraire les couleurs|Extract colors|Farben extrahieren|Extraer colores|Извлечь цвета|色を抽出
Appliquer la palette|Apply palette|Palette anwenden|Aplicar paleta|Применить палитру|パレットを適用
Importer une palette|Import palette|Palette importieren|Importar paleta|Импорт палитры|パレットを読み込む
Palette invalide|Invalid palette|Ungültige Palette|Paleta no válida|Неверная палитра|無効なパレット
Calque de réglage|Adjustment layer|Einstellungsebene|Capa de ajuste|Корректирующий слой|調整レイヤー
Saturation|Saturation|Sättigung|Saturación|Насыщенность|彩度
Contraste|Contrast|Kontrast|Contraste|Контраст|コントラスト
Gamma|Gamma|Gamma|Gamma|Гамма|ガンマ
Réinitialiser|Reset|Zurücksetzen|Restablecer|Сбросить|リセット
Ajouter une couleur|Add color|Farbe hinzufügen|Añadir color|Добавить цвет|色を追加
Dossier|Folder|Ordner|Carpeta|Папка|フォルダー
Commandes|Commands|Befehle|Comandos|Команды|コマンド
Rechercher une commande|Find a command|Befehl suchen|Buscar comando|Найти команду|コマンドを検索
Épingler|Pin|Anheften|Fijar|Закрепить|ピン留め
Menu radial|Radial menu|Kreismenü|Menú radial|Круговое меню|ラジアルメニュー
Espaces de travail|Workspaces|Arbeitsbereiche|Espacios de trabajo|Рабочие пространства|ワークスペース
Nom de la disposition|Layout name|Layoutname|Nombre de diseño|Название раскладки|レイアウト名
Échelle de l’interface|Interface scale|Oberflächenskalierung|Escala de interfaz|Масштаб интерфейса|UI倍率
Concentration|Focus mode|Fokusmodus|Modo concentración|Режим фокуса|集中モード
Accueil|Home|Startseite|Inicio|Главная|ホーム
Projets récents|Recent projects|Letzte Projekte|Proyectos recientes|Недавние проекты|最近のプロジェクト
Nouvel onglet|New tab|Neuer Tab|Nueva pestaña|Новая вкладка|新しいタブ
Fermer l’onglet|Close tab|Tab schließen|Cerrar pestaña|Закрыть вкладку|タブを閉じる
Enregistrez le projet avant de fermer cet onglet.|Save the project before closing this tab.|Speichere das Projekt vor dem Schließen des Tabs.|Guarda el proyecto antes de cerrar esta pestaña.|Сохраните проект перед закрытием вкладки.|このタブを閉じる前にプロジェクトを保存してください。
Modèle de départ|Template|Vorlage|Plantilla|Шаблон|テンプレート
Textures transparentes|Transparent textures|Transparente Texturen|Texturas transparentes|Прозрачные текстуры|透明テクスチャ
Créer dans un onglet|Create in a tab|In Tab erstellen|Crear en pestaña|Создать во вкладке|タブで作成
Comparer les projets|Compare projects|Projekte vergleichen|Comparar proyectos|Сравнить проекты|プロジェクト比較
Écrire le projet sur disque|Write project to disk|Projekt auf Datenträger schreiben|Guardar proyecto en disco|Записать проект на диск|ディスクに保存
Projet enregistré|Project saved|Projekt gespeichert|Proyecto guardado|Проект сохранён|保存しました
Un autre onglet a modifié le brouillon. Sauvegarde locale suspendue.|Another tab changed the draft. Local saving paused.|Ein anderer Tab hat den Entwurf geändert. Lokales Speichern pausiert.|Otra pestaña cambió el borrador. Guardado local en pausa.|Другая вкладка изменила черновик. Сохранение приостановлено.|別のタブで下書きが変更され、保存を一時停止しました。
Garder les deux|Keep both|Beide behalten|Conservar ambos|Сохранить оба|両方保持
Conserver ma version|Keep my version|Meine Version behalten|Conservar mi versión|Оставить мою версию|自分の版を保持
Exporter les variantes|Export variants|Varianten exportieren|Exportar variantes|Экспорт вариантов|バリエーションを書き出す
Composants|Components|Komponenten|Componentes|Компоненты|パーツ
Nom du composant|Component name|Komponentenname|Nombre del componente|Имя компонента|パーツ名
Diagnostic|Diagnostics|Diagnose|Diagnóstico|Диагностика|診断
Hors UV|Outside UV|Außerhalb UV|Fuera de UV|Вне UV|UV範囲外
Transparents|Transparent|Transparent|Transparentes|Прозрачные|透明
Semi-transparents|Translucent|Halbtransparent|Semitransparentes|Полупрозрачные|半透明
Émission sans diffuse|Emission without diffuse|Leuchten ohne Grundfarbe|Emisión sin difusa|Свечение без основы|拡散色のない発光
Séparer les vues|Resize views|Ansichten aufteilen|Dividir vistas|Разделить виды|ビューの分割
Loupe|Magnifier|Lupe|Lupa|Лупа|拡大鏡
Suivi UV|UV tracking|UV verfolgen|Seguimiento UV|Следить за UV|UV 追従
Verrouiller la caméra|Lock camera|Kamera sperren|Bloquear cámara|Заблокировать камеру|カメラを固定
Verrouiller la pose|Lock pose|Pose sperren|Bloquear pose|Заблокировать позу|ポーズを固定
Peinture 3D|3D painting|3D-Malerei|Pintura 3D|Рисование в 3D|3Dペイント
Pixel art|Pixel art|Pixel-Art|Arte de píxeles|Пиксель-арт|ドット絵
Appliquer la disposition|Apply layout|Anordnung anwenden|Aplicar disposición|Применить макет|レイアウトを適用
Détacher la vue 3D|Detach 3D view|3D-Ansicht ablösen|Separar vista 3D|Отделить 3D-вид|3Dビューを切り離す
Autorisez les fenêtres contextuelles|Allow pop-ups|Pop-ups zulassen|Permite las ventanas emergentes|Разрешите всплывающие окна|ポップアップを許可してください
Mémoire estimée des projets|Estimated project memory|Geschätzter Projektspeicher|Memoria estimada de proyectos|Оценка памяти проектов|プロジェクトの推定メモリ
Règles et guides|Rulers and guides|Lineale und Hilfslinien|Reglas y guías|Линейки и направляющие|定規とガイド
Magnétisme|Snapping|Einrasten|Ajuste|Привязка|スナップ
Grille de pixels|Pixel grid|Pixelraster|Cuadrícula de píxeles|Пиксельная сетка|ピクセルグリッド
Centre|Center|Mitte|Centro|Центр|中心
Guides|Guides|Hilfslinien|Guías|Направляющие|ガイド
Bords UV|UV edges|UV-Kanten|Bordes UV|Границы UV|UV境界
Effacer les guides|Clear guides|Hilfslinien löschen|Borrar guías|Удалить направляющие|ガイドを消去
Grouper en onglets|Group as tabs|Als Tabs gruppieren|Agrupar en pestañas|Сгруппировать во вкладки|タブにまとめる
Rayures|Scratches|Kratzer|Arañazos|Царапины|引っかき傷
Usure|Wear|Abnutzung|Desgaste|Износ|摩耗
Rouille|Rust|Rost|Óxido|Ржавчина|さび
Poussière|Dust|Staub|Polvo|Пыль|ほこり
Coutures|Stitches|Nähte|Costuras|Швы|縫い目
Tramage|Dithering|Dithering|Tramado|Дизеринг|ディザリング
Matrice|Matrix|Matrix|Matriz|Матрица|マトリックス
Densité|Density|Dichte|Densidad|Плотность|密度
Éditeur de brosse|Brush editor|Pinsel-Editor|Editor de pincel|Редактор кисти|ブラシエディター
Ajouter une étape|Add color stop|Farbstopp hinzufügen|Añadir punto de color|Добавить цветовую точку|中間色を追加
Position|Position|Position|Posición|Позиция|位置
Effets du calque|Layer effects|Ebeneneffekte|Efectos de capa|Эффекты слоя|レイヤー効果
Contour|Outline|Kontur|Contorno|Обводка|輪郭
Intérieur|Inside|Innen|Interior|Внутри|内側
Extérieur|Outside|Außen|Exterior|Снаружи|外側
Lueur|Glow|Leuchten|Resplandor|Свечение|光彩
Ombre portée|Drop shadow|Schlagschatten|Sombra paralela|Тень|ドロップシャドウ
Reflet|Reflection|Spiegelung|Reflejo|Отражение|反射
Incrustation de couleur|Color overlay|Farbüberlagerung|Superposición de color|Наложение цвета|カラーオーバーレイ
Rayon|Radius|Radius|Radio|Радиус|半径
Écrêter sur le calque inférieur|Clip to layer below|An unterer Ebene beschneiden|Recortar según la capa inferior|Обрезать по нижнему слою|下のレイヤーでクリップ
Organiser les calques|Organize layers|Ebenen organisieren|Organizar capas|Управление слоями|レイヤーの整理
Filtrer par nom|Filter by name|Nach Namen filtern|Filtrar por nombre|Фильтр по имени|名前で絞り込み
Filtrer par couleur|Filter by color|Nach Farbe filtern|Filtrar por color|Фильтр по цвету|色で絞り込み
Filtrer par type|Filter by type|Nach Typ filtern|Filtrar por tipo|Фильтр по типу|種類で絞り込み
Calque de référence|Reference layer|Referenzebene|Capa de referencia|Справочный слой|参照レイヤー
Étiquette|Tag|Markierung|Etiqueta|Метка|タグ
Tous|All|Alle|Todos|Все|すべて
Visible|Visible|Sichtbar|Visible|Видимый|表示
Masqué|Hidden|Ausgeblendet|Oculta|Скрытый|非表示
Sans couleur|No color|Ohne Farbe|Sin color|Без цвета|色なし
Bleu|Blue|Blau|Azul|Синий|青
Vert|Green|Grün|Verde|Зелёный|緑
Jaune|Yellow|Gelb|Amarillo|Жёлтый|黄
Rouge|Red|Rot|Rojo|Красный|赤
Lier les calques|Link layers|Ebenen verknüpfen|Vincular capas|Связать слои|レイヤーをリンク
Délier les calques|Unlink layers|Verknüpfung lösen|Desvincular capas|Разъединить слои|リンクを解除
Écarts aux coutures UV|UV seam differences|Abweichungen an UV-Nähten|Diferencias en costuras UV|Различия на UV-швах|UV境界の色差
Harmoniser les coutures|Blend seams|Nähte angleichen|Igualar costuras|Сгладить швы|境界をなじませる
Placer un objet|Place object|Objekt platzieren|Colocar objeto|Разместить объект|オブジェクトを配置
Modifier l’objet|Edit object|Objekt bearbeiten|Editar objeto|Изменить объект|オブジェクトを編集
Pixelliser|Rasterize|Rastern|Rasterizar|Растрировать|ラスタライズ
Largeur|Width|Breite|Ancho|Ширина|幅
Angle|Angle|Winkel|Ángulo|Угол|角度
Objet|Object|Objekt|Objeto|Объект|オブジェクト
Blueprint personnel|Custom blueprint|Eigener Bauplan|Plano personal|Свой чертёж|自作設計図
Décor et placement|Environment and placement|Umgebung und Position|Entorno y posición|Окружение и размещение|環境と配置
Orientation|Orientation|Ausrichtung|Orientación|Ориентация|向き
Importer un blueprint|Import blueprint|Bauplan importieren|Importar plano|Импортировать чертёж|設計図を読み込む
Emplacements proposés|Suggested positions|Vorgeschlagene Plätze|Posiciones sugeridas|Предлагаемые места|配置候補
Bloc de sol|Floor block|Bodenblock|Bloque de suelo|Блок пола|床ブロック
Se placer ici|Stand here|Hier platzieren|Colocarse aquí|Встать здесь|ここに立つ
Sol impraticable|No standing room here|Kein Platz zum Stehen|Sin espacio para ponerse de pie|Здесь нельзя встать|ここには立てません
Blueprint invalide ou sans sol praticable|Invalid blueprint or no suitable floor|Ungültiger Bauplan oder kein begehbarer Boden|Plano no válido o sin suelo transitable|Чертёж повреждён или нет подходящего пола|設計図が無効か、立てる床がありません
Caméra libre|Free camera|Freie Kamera|Cámara libre|Свободная камера|フリーカメラ
Réglages de lumière|Lighting controls|Lichteinstellungen|Ajustes de iluminación|Настройки освещения|照明設定
Exposition|Exposure|Belichtung|Exposición|Экспозиция|露出
Intensité de l’émission|Emission intensity|Emissionsstärke|Intensidad de emisión|Сила свечения|発光強度
Halo|Halo|Lichthof|Halo|Ореол|光のにじみ
Atténuation|Falloff|Lichtabfall|Atenuación|Затухание|減衰
Ombres dynamiques|Dynamic shadows|Dynamische Schatten|Sombras dinámicas|Динамические тени|動的な影
Comparer les éclairages|Compare lighting|Beleuchtung vergleichen|Comparar luces|Сравнить освещение|照明を比較
Repos|Idle|Ruhe|Reposo|Покой|待機
Marche|Walk|Gehen|Caminar|Ходьба|歩行
Course|Run|Laufen|Correr|Бег|走行
Première personne|First person|Egoperspektive|Primera persona|От первого лица|一人称
Avancer|Forward|Vorwärts|Avanzar|Вперёд|前進
Reculer|Backward|Rückwärts|Retroceder|Назад|後退
Pose et personnages|Pose and characters|Pose und Figuren|Pose y personajes|Поза и персонажи|ポーズとキャラクター
Articulation|Joint|Gelenk|Articulación|Сустав|関節
Réinitialiser l’articulation|Reset joint|Gelenk zurücksetzen|Restablecer articulación|Сбросить сустав|関節をリセット
Réinitialiser la pose|Reset pose|Pose zurücksetzen|Restablecer pose|Сбросить позу|ポーズをリセット
Ajouter une copie figée|Add still copy|Standbild hinzufügen|Añadir copia estática|Добавить статичную копию|静止コピーを追加
Vidéo WebM|WebM video|WebM-Video|Vídeo WebM|Видео WebM|WebM 動画
Durée (s)|Duration (s)|Dauer (s)|Duración (s)|Длительность (с)|長さ（秒）
Arrêter|Stop|Stopp|Detener|Стоп|停止
WebM indisponible|WebM unavailable|WebM nicht verfügbar|WebM no disponible|WebM недоступен|WebM は利用できません
Scènes enregistrées|Saved scenes|Gespeicherte Szenen|Escenas guardadas|Сохранённые сцены|保存したシーン
Nom de la scène|Scene name|Szenenname|Nombre de la escena|Название сцены|シーン名
Enregistrer la scène|Save scene|Szene speichern|Guardar escena|Сохранить сцену|シーンを保存
Cockpit|Cockpit|Cockpit|Cabina|Кабина|コックピット
Hangar|Hangar|Hangar|Hangar|Ангар|格納庫
Couloir|Corridor|Korridor|Pasillo|Коридор|通路
Salle des machines|Engine room|Maschinenraum|Sala de máquinas|Машинное отделение|機関室
Extérieur spatial|Space exterior|Weltraum|Exterior espacial|Открытый космос|宇宙空間
Alerte rouge|Red alert|Roter Alarm|Alerta roja|Красная тревога|非常警報
Session enregistrée|Session saved|Sitzung gespeichert|Sesión guardada|Сеанс сохранён|セッションを保存しました
Session non enregistrée|Session not saved|Sitzung nicht gespeichert|Sesión sin guardar|Сеанс не сохранён|セッション未保存
Enregistrement de la session|Saving session|Sitzung wird gespeichert|Guardando sesión|Сохранение сеанса|セッションを保存中
Uniformes et variantes|Uniforms and variants|Uniformen und Varianten|Uniformes y variantes|Форма и варианты|制服とバリエーション
Uniforme|Uniform|Uniform|Uniforme|Форма|制服
Pantalon|Trousers|Hose|Pantalones|Брюки|ズボン
Galons|Rank stripes|Rangstreifen|Galones|Нашивки|階級章
Grade|Rank|Rang|Rango|Звание|階級
Appliquer un uniforme|Apply uniform|Uniform anwenden|Aplicar uniforme|Применить форму|制服を適用
Variante|Variant|Variante|Variante|Вариант|バリエーション
Créer une variante|Create variant|Variante erstellen|Crear variante|Создать вариант|バリエーションを作成
Actualiser les variantes|Update variants|Varianten aktualisieren|Actualizar variantes|Обновить варианты|バリエーションを更新
Variantes actualisées|Updated variants|Aktualisierte Varianten|Variantes actualizadas|Обновлено вариантов|更新数
Conflits|Conflicts|Konflikte|Conflictos|Конфликты|競合
Planche de présentation|Contact sheet|Kontaktbogen|Hoja de contactos|Лист коллекции|一覧シート
Projet NPCCreator|NPCCreator project|NPCCreator-Projekt|Proyecto de NPCCreator|Проект NPCCreator|NPCCreator プロジェクト
PNJ|NPC|NPC|PNJ|НИП|NPC
Créer pour ce PNJ|Create for this NPC|Für diesen NPC erstellen|Crear para este PNJ|Создать для персонажа|この NPC 用に作成
Favoris|Favourites|Favoriten|Favoritos|Избранное|お気に入り
Favori|Favourite|Favorit|Favorito|В избранном|お気に入り
Étiquettes|Tags|Schlagwörter|Etiquetas|Метки|タグ
Classer|Organize|Einordnen|Clasificar|Упорядочить|整理
Rechercher|Search|Suchen|Buscar|Поиск|検索
Import impossible|Import failed|Import fehlgeschlagen|No se pudo importar|Ошибка импорта|読み込めません
Exporter la bibliothèque|Export library|Bibliothek exportieren|Exportar biblioteca|Экспорт библиотеки|ライブラリを書き出す
Importer la bibliothèque|Import library|Bibliothek importieren|Importar biblioteca|Импорт библиотеки|ライブラリを読み込む
Gérer le stockage|Manage storage|Speicher verwalten|Gestionar almacenamiento|Управление хранилищем|ストレージ管理
Supprimer la sélection|Delete selected|Auswahl löschen|Eliminar selección|Удалить выбранное|選択項目を削除
Confirmer la suppression|Confirm deletion|Löschen bestätigen|Confirmar eliminación|Подтвердите удаление|削除の確認
Éléments sélectionnés|Selected items|Ausgewählte Elemente|Elementos seleccionados|Выбранные элементы|選択した項目
Copies de migration|Migration backups|Migrationskopien|Copias de migración|Копии перед миграцией|移行前のコピー
Quota inconnu|Unknown quota|Speicherlimit unbekannt|Cuota desconocida|Квота неизвестна|容量不明
Activer le mode hors ligne|Enable offline mode|Offline-Modus aktivieren|Activar modo sin conexión|Включить автономный режим|オフラインモードを有効にする
Accès hors ligne prêt|Offline access ready|Offlinezugriff bereit|Acceso sin conexión listo|Автономный режим готов|オフラインで利用可能
Accès hors ligne indisponible|Offline access unavailable|Offlinezugriff nicht verfügbar|Acceso sin conexión no disponible|Автономный режим недоступен|オフライン利用不可
Onglets et récupération|Tabs and recovery|Tabs und Wiederherstellung|Pestañas y recuperación|Вкладки и восстановление|タブと復元`
    .split("\n")
    .map((line) => {
      const row = line.split("|");
      return [row[0], row];
    }),
);

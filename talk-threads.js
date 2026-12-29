"use strict";

// What keeps a conversation on its subject, free of DOM: follow-up questions, reactions, and everyday events people mention.
// "@name" starts a subject; "@name /words/" is an event that is only recognised, never started by them.
// "?" asks on, "=" reacts, "!" is the first thing they say to an event. Columns: Turkish | English | German | French | Spanish | Italian | Portuguese,
// then after "#" quick answers as Turkish/English. {he|she} is the writer, [he|she] the reader.
globalThis.PullzyTalkThreads=(()=>{
  const source=`
@coffee
? Evde nasıl yapıyorsun, makine mi cezve mi?|How do you make it at home, machine or pot?|Wie machst du ihn zu Hause, Maschine oder Kanne?|Tu le fais comment chez toi, machine ou cafetière ?|¿Cómo lo haces en casa, máquina o cafetera?|A casa come lo fai, macchinetta o moka?|Como você faz em casa, máquina ou coador? # Makine/Machine;Cezve/Pot;Dışarıdan alıyorum/I buy it out
? Günde kaç fincanı geçince saçmalamaya başlıyorsun?|How many cups before you start talking nonsense?|Ab wie vielen Tassen redest du Unsinn?|À partir de combien de tasses tu dis n’importe quoi ?|¿A partir de cuántas tazas empiezas a decir tonterías?|Dopo quante tazzine inizi a dire sciocchezze?|Depois de quantas xícaras você começa a falar besteira? # İki/Two;Dört/Four;Sınır yok/No limit
? Hep gittiğin bir yer var mı, yoksa deniyor musun?|Do you have a regular place or do you try new ones?|Hast du einen Stammladen oder probierst du Neues?|Tu as ton café habituel ou tu testes ?|¿Tienes un sitio fijo o vas probando?|Hai un posto fisso o provi sempre?|Você tem um lugar fixo ou vai testando? # Hep aynı yer/Always the same;Deniyorum/I try new ones
= Kahve kokusu geldi bana şu an.|I can almost smell the coffee now.|Ich riech den Kaffee schon fast.|Je sens presque l’odeur du café.|Casi huelo el café desde aquí.|Mi sembra di sentire il profumo.|Já senti o cheiro do café daqui.
= Kahve konusunda bir fikri olan insanı severim.|I like people with opinions on coffee.|Ich mag Leute mit einer Meinung zu Kaffee.|J’aime les gens qui ont un avis sur le café.|Me gusta la gente con opinión sobre el café.|Mi piace chi ha un’opinione sul caffè.|Gosto de gente que tem opinião sobre café.
@music
? Şu sıralar en çok kimi dinliyorsun?|Who are you listening to most these days?|Wen hörst du gerade am meisten?|Tu écoutes surtout qui en ce moment ?|¿A quién escuchas más últimamente?|Chi ascolti di più in questo periodo?|Quem você mais tem ouvido ultimamente?
? En son hangi şarkıyı üst üste çaldın?|Which song did you last play on repeat?|Welchen Song hast du zuletzt in Dauerschleife gehört?|C’est quoi la dernière chanson que tu as mise en boucle ?|¿Qué canción pusiste en bucle por última vez?|Qual è l’ultima canzone che hai messo in loop?|Qual foi a última música que você ouviu no repeat?
? Çaldığın bir şey var mı, yoksa duşta mı söylüyorsun?|Do you play anything, or just sing in the shower?|Spielst du was oder singst du nur unter der Dusche?|Tu joues d’un truc ou tu chantes juste sous la douche ?|¿Tocas algo o solo cantas en la ducha?|Suoni qualcosa o canti solo sotto la doccia?|Você toca alguma coisa ou só canta no chuveiro? # Gitar/Guitar;Sadece duşta/Only in the shower;Hiçbiri/Neither
= Açıp dinleyeceğim, sonra sana ne düşündüğümü yazarım.|I’ll put it on and tell you what I think.|Ich mach’s mal an und sag dir, wie ich’s finde.|Je vais écouter et je te dirai ce que j’en pense.|Lo pongo y luego te digo qué me parece.|Lo ascolto e poi ti dico che ne penso.|Vou ouvir e depois te conto o que achei.
= Müzik zevkinden insan çok şey anlıyor, not alıyorum.|You learn a lot from someone’s taste in music. I’m taking notes.|Am Musikgeschmack merkt man viel, ich schreib mit.|On apprend beaucoup avec les goûts musicaux, je prends des notes.|Se aprende mucho de los gustos musicales, tomo nota.|Dai gusti musicali si capisce molto, prendo appunti.|Dá pra saber muito pelo gosto musical, tô anotando.
@film
? Genelde sinemada mı izlersin, evde mi?|Do you usually watch at the cinema or at home?|Schaust du eher im Kino oder zu Hause?|Tu regardes plutôt au ciné ou à la maison ?|¿Sueles verlas en el cine o en casa?|Di solito li guardi al cinema o a casa?|Você costuma ver no cinema ou em casa? # Sinemada/At the cinema;Evde/At home
? Kötü sonla biten filmi sever misin?|Do you like films that end badly?|Magst du Filme mit schlechtem Ende?|Tu aimes les films qui finissent mal ?|¿Te gustan las pelis que acaban mal?|Ti piacciono i film che finiscono male?|Você gosta de filme com final triste? # Severim/I do;Yok, mutlu bitsin/No, happy endings
? İzlerken konuşanlardan mısın?|Do you talk during films?|Redest du beim Filmschauen?|Tu parles pendant les films ?|¿Eres de los que hablan durante la peli?|Parli durante i film?|Você fala durante o filme? # Asla/Never;Biraz/A bit;Sürekli/All the time
= Bana da akşam için fikir verdin.|You just gave me an idea for tonight.|Jetzt hab ich auch eine Idee für heute Abend.|Tu me donnes une idée pour ce soir.|Me has dado una idea para esta noche.|Mi hai dato un’idea per stasera.|Você me deu uma ideia pra hoje à noite.
@book
? Sevmediğin kitabı yarım bırakır mısın?|Do you quit a book you don’t like?|Brichst du ein Buch ab, wenn’s dir nicht gefällt?|Tu abandonnes un livre que t’aimes pas ?|¿Dejas a medias un libro que no te gusta?|Molli un libro che non ti piace?|Você larga um livro de que não gosta? # Hemen/Right away;Asla/Never
? Nerede okuyorsun genelde, yatakta mı yolda mı?|Where do you usually read, in bed or on the way?|Wo liest du meistens, im Bett oder unterwegs?|Tu lis où en général, au lit ou dans les transports ?|¿Dónde lees normalmente, en la cama o de camino?|Dove leggi di solito, a letto o in viaggio?|Onde você costuma ler, na cama ou no caminho? # Yatakta/In bed;Yolda/On the way;Kafede/In a café
= Okuyan biriyle yazışmak başka oluyor.|Writing with someone who reads is something else.|Mit jemandem schreiben, der liest, ist was anderes.|Écrire avec quelqu’un qui lit, c’est autre chose.|Escribirse con alguien que lee es otra cosa.|Scriversi con chi legge è un’altra cosa.|Conversar com quem lê é outra coisa.
@art
? En son seni gerçekten durduran şey neydi?|What was the last thing that really stopped you?|Was hat dich zuletzt richtig stehen bleiben lassen?|C’est quoi le dernier truc qui t’a vraiment [arrêté|arrêtée] ?|¿Qué fue lo último que te dejó [parado|parada]?|Qual è l’ultima cosa che ti ha davvero [fermato|fermata]?|Qual foi a última coisa que te fez parar de verdade? # Bir resim/A painting;Bir fotoğraf/A photo;Bir bina/A building
? Kendin de bir şeyler yapıyor musun?|Do you make things yourself?|Machst du selbst auch was?|Tu crées des choses toi aussi ?|¿Tú también haces cosas?|Anche tu fai qualcosa di tuo?|Você também cria alguma coisa? # Çiziyorum/I draw;Fotoğraf çekiyorum/I take photos;Sadece bakıyorum/I just look
= Bunu birlikte görmek isterdim.|I’d have liked to see that with you.|Das hätte ich gern mit dir gesehen.|J’aurais aimé voir ça avec toi.|Me habría gustado verlo contigo.|Mi sarebbe piaciuto vederlo con te.|Queria ter visto isso com você.
@outdoors
? Yalnız mı gidiyorsun, biriyle mi?|Do you go alone or with someone?|Gehst du allein oder mit jemandem?|Tu y vas [seul|seule] ou avec quelqu’un ?|¿Vas [solo|sola] o con alguien?|Ci vai da [solo|sola] o con qualcuno?|Você vai [sozinho|sozinha] ou com alguém? # Yalnız/Alone;Arkadaşlarla/With friends;Köpekle/With the dog
? En sevdiğin rota neresi, oraya kimseyi götürdün mü?|What’s your favourite route, and have you taken anyone there?|Was ist deine Lieblingsstrecke, und warst du da schon mit jemandem?|C’est quoi ton coin préféré, tu y as déjà emmené quelqu’un ?|¿Cuál es tu ruta favorita? ¿Has llevado a alguien?|Qual è il tuo giro preferito? Ci hai mai portato qualcuno?|Qual é seu caminho favorito? Já levou alguém lá?
? Yağmur başlasa döner misin, devam mı edersin?|If it starts raining, do you turn back or keep going?|Wenn’s anfängt zu regnen, drehst du um oder gehst du weiter?|S’il se met à pleuvoir, tu rentres ou tu continues ?|Si empieza a llover, ¿te vuelves o sigues?|Se inizia a piovere, torni indietro o vai avanti?|Se começa a chover, você volta ou continua? # Devam/Keep going;Dönerim/Turn back
= Oh, canım çekti. Bugün hiç dışarı çıkmadım.|Now I want that. I haven’t been outside today.|Oh, jetzt will ich auch. War heute noch gar nicht draußen.|Ça me donne envie. Je suis pas {sorti|sortie} aujourd’hui.|Qué ganas. Hoy no he salido nada.|Che voglia. Oggi non sono {uscito|uscita} per niente.|Deu vontade. Hoje nem saí de casa.
@games
? Oynamayı kimden öğrendin?|Who taught you to play?|Von wem hast du spielen gelernt?|Qui t’a appris à jouer ?|¿Quién te enseñó a jugar?|Chi ti ha insegnato a giocare?|Quem te ensinou a jogar? # Babamdan/My dad;Dedemden/My grandpa;Kendi kendime/I taught myself
? Son oyunda ne oldu, kazandın mı?|What happened last game, did you win?|Wie lief das letzte Spiel, hast du gewonnen?|La dernière partie, tu as gagné ?|¿Qué tal la última partida, ganaste?|L’ultima partita com’è andata, hai vinto?|Como foi o último jogo, você ganhou? # Kazandım/I won;Konuşmak istemiyorum/I don’t want to talk about it
= Kendine güvenin yerinde, bunu sınamak lazım.|You sound confident. We should test that.|Klingt selbstbewusst. Das müssen wir testen.|T’as l’air [sûr|sûre] de toi, faut tester ça.|Te veo con confianza, habrá que comprobarlo.|Ti vedo [sicuro|sicura], bisogna verificare.|Tá confiante, hein. Precisamos testar isso.
@travel
? Neden orası, ilk aklına gelen mi?|Why there? First thing that came to mind?|Warum gerade da? Das Erste, was dir einfiel?|Pourquoi là ? La première idée qui t’est venue ?|¿Por qué ahí? ¿Lo primero que se te ocurrió?|Perché proprio lì? La prima cosa che ti è venuta?|Por que lá? Foi o primeiro que veio à cabeça? # İlk aklıma gelen/First thing;Eski bir hayal/An old dream
? Tek başına mı gezersin, kalabalık mı?|Do you travel solo or with a crowd?|Reist du lieber allein oder mit anderen?|Tu voyages en solo ou à plusieurs ?|¿Viajas [solo|sola] o en grupo?|Viaggi da [solo|sola] o in compagnia?|Você viaja [sozinho|sozinha] ou em grupo? # Tek başıma/Solo;İki kişi/Two people;Kalabalık/A crowd
? Gittiğin yerler içinde en iyi nerede yedin?|Of all the places you’ve been, where was the best food?|Wo hast du auf Reisen am besten gegessen?|De tous tes voyages, où est-ce que t’as le mieux mangé ?|De los sitios donde has estado, ¿dónde comiste mejor?|Tra i posti che hai visto, dove hai mangiato meglio?|De todos os lugares, onde você comeu melhor?
= Gitmek istediğim yerlerin listesi uzun, bir satır daha ekledin.|My list of places to go is long, and you just added a line.|Meine Liste mit Reisezielen ist lang, jetzt kommt noch eins dazu.|Ma liste d’endroits à voir est longue, tu viens d’en ajouter un.|Mi lista de sitios es larga y acabas de añadir otro.|La mia lista di posti è lunga, ne hai aggiunto uno.|Minha lista de lugares é longa, você botou mais um.
= Anlatınca bavulumu çıkarasım geldi.|You make me want to get my suitcase out.|Da will ich gleich den Koffer holen.|Tu me donnes envie de sortir ma valise.|Me dan ganas de sacar la maleta.|Mi fai venire voglia di tirare fuori la valigia.|Deu vontade de pegar a mala.
@food
? En iyi yaptığın yemek ne?|What’s the best thing you cook?|Was kochst du am besten?|C’est quoi le plat que tu réussis le mieux ?|¿Cuál es el plato que mejor te sale?|Qual è il piatto che ti viene meglio?|Qual é o prato que você faz melhor? # Makarna/Pasta;Menemen/Eggs;Tost/Toast
? Peki hiç yemem dediğin bir şey var?|And something you’d never eat?|Und was würdest du nie essen?|Et un truc que tu mangerais jamais ?|¿Y algo que no comerías nunca?|E una cosa che non mangeresti mai?|E tem algo que você não come de jeito nenhum? # Mantar/Mushrooms;Sakatat/Offal;Her şeyi yerim/I eat everything
? Tarifi verir misin yoksa sır mı?|Will you share the recipe or is it a secret?|Verrätst du das Rezept oder ist es geheim?|Tu donnes la recette ou c’est secret ?|¿Me das la receta o es secreta?|Mi dai la ricetta o è un segreto?|Você passa a receita ou é segredo? # Veririm/I’ll share it;Sır/It’s a secret
= Dolabı açtım, limon ve hardal var. Beni kurtar.|I opened my fridge: a lemon and mustard. Save me.|Hab den Kühlschrank aufgemacht: Zitrone und Senf. Rette mich.|J’ai ouvert mon frigo : un citron et de la moutarde. Sauve-moi.|He abierto la nevera: un limón y mostaza. Sálvame.|Ho aperto il frigo: un limone e senape. Salvami.|Abri a geladeira: limão e mostarda. Me salva.
@weekend
? Bu hafta sonu için bir şey ayarladın mı?|Any plans yet for this weekend?|Hast du fürs Wochenende schon was vor?|T’as déjà prévu un truc ce week-end ?|¿Ya tienes algo para este finde?|Hai già qualcosa per questo weekend?|Já marcou alguma coisa pro fim de semana? # Henüz yok/Not yet;Arkadaşlarla/With friends;Dinleneceğim/Resting
? Sabahçı mısın, öğlene kadar uyuyan mı?|Early riser or asleep till noon?|Frühaufsteher oder bis mittags im Bett?|Plutôt lève-tôt ou au lit jusqu’à midi ?|¿Madrugas o duermes hasta mediodía?|Ti alzi presto o dormi fino a mezzogiorno?|Acorda cedo ou dorme até meio-dia? # Sabahçı/Early;Öğlene kadar/Till noon
= Bu plana ben de yazılırım.|Sign me up for that plan.|Bei dem Plan bin ich dabei.|Je m’inscris à ce plan.|Me apunto a ese plan.|Mi iscrivo a questo piano.|Me inclui nesse plano.
@pets
? Evde bir tane var mı?|Do you have one at home?|Hast du eins zu Hause?|Tu en as un chez toi ?|¿Tienes uno en casa?|Ne hai uno a casa?|Você tem um em casa? # Var/I do;Keşke/I wish
? Adı ne, yoksa ne koyardın?|What’s its name, or what would it be?|Wie heißt das Tier, oder wie würde es heißen?|Il s’appelle comment, ou tu l’appellerais comment ?|¿Cómo se llama, o cómo lo llamarías?|Come si chiama, o come lo chiameresti?|Qual é o nome, ou qual seria?
= Dün kedi videolarına bir saat verdim, suçluyum.|I lost an hour to cat videos yesterday. Guilty.|Gestern hab ich eine Stunde Katzenvideos geschaut. Schuldig.|Hier j’ai perdu une heure sur des vidéos de chats. Coupable.|Ayer perdí una hora con vídeos de gatos. Culpable.|Ieri ho perso un’ora con i video di gatti. Colpevole.|Ontem perdi uma hora em vídeo de gato. Culpa minha.
@sport
? Haftada kaç gün gidebiliyorsun?|How many days a week do you manage?|Wie oft schaffst du’s pro Woche?|Tu y vas combien de fois par semaine ?|¿Cuántos días a la semana vas?|Quante volte a settimana riesci?|Quantas vezes por semana você consegue? # Üç/Three;Her gün/Every day;Niyetim var/I mean to
? Seni buna başlatan ne oldu?|What got you started?|Wie bist du dazu gekommen?|Qu’est-ce qui t’a fait commencer ?|¿Qué te hizo empezar?|Cosa ti ha fatto iniziare?|O que te fez começar?
= Bravo, ben merdivende nefes nefese kalıyorum.|Well done. Stairs leave me out of breath.|Respekt, mich machen schon Treppen fertig.|Bravo, moi les escaliers m’achèvent.|Bravo, a mí me matan las escaleras.|Complimenti, io mi stanco con le scale.|Parabéns, eu fico sem ar na escada.
@day
? Peki bugün seni en çok ne yordu?|And what wore you out the most today?|Und was hat dich heute am meisten geschafft?|Et qu’est-ce qui t’a le plus [fatigué|fatiguée] aujourd’hui ?|¿Y qué te cansó más hoy?|E cosa ti ha stancato di più oggi?|E o que mais te cansou hoje? # İş/Work;İnsanlar/People;Hiçbir şey/Nothing
? Günün en iyi beş dakikası hangisiydi?|What were the best five minutes of your day?|Was waren die besten fünf Minuten heute?|C’était quoi les cinq meilleures minutes de ta journée ?|¿Cuáles fueron los mejores cinco minutos del día?|Quali sono stati i cinque minuti migliori della giornata?|Quais foram os melhores cinco minutos do seu dia? # Kahve molası/Coffee break;Eve dönüş/Getting home;Şu an/Right now
= Böyle küçük şeyleri duymayı seviyorum.|I like hearing small things like that.|Ich mag solche kleinen Sachen.|J’aime bien ces petits trucs.|Me gusta oír esas cosas pequeñas.|Mi piacciono queste piccole cose.|Gosto de ouvir essas coisinhas.
@evening
? Yalnız mı takılırsın, birini mi ararsın?|Would you stay on your own or call someone?|Bleibst du allein oder rufst du wen an?|Tu restes [seul|seule] ou tu appelles quelqu’un ?|¿Te quedas a solas o llamas a alguien?|Te ne stai per conto tuo o chiami qualcuno?|Você fica na sua ou chama alguém? # Yalnız/On my own;Birini ararım/I’d call someone
= Benim akşamlar da genelde kanepede bitiyor.|My evenings usually end on the sofa too.|Meine Abende enden auch meistens auf dem Sofa.|Moi aussi mes soirées finissent sur le canapé.|Mis noches también acaban en el sofá.|Anche le mie serate finiscono sul divano.|Minhas noites também terminam no sofá.
@self
? Arkadaşların da aynı şeyi söyler mi?|Would your friends say the same?|Würden deine Freunde das auch sagen?|Tes amis diraient pareil ?|¿Tus amigos dirían lo mismo?|I tuoi amici direbbero lo stesso?|Seus amigos diriam o mesmo? # Evet/Yes;Asla/Never;Sormak lazım/I’d have to ask
? Hep böyle miydin, sonradan mı oldu?|Were you always like that or did it come later?|Warst du schon immer so oder kam das später?|T’as toujours été comme ça ou c’est venu après ?|¿Siempre has sido así o vino después?|Sei sempre [stato|stata] così o è arrivato dopo?|Você sempre foi assim ou veio depois? # Hep böyleydim/Always;Sonradan/It came later
= Güzel anlattın, kafamda biri oluştu.|Nicely put, I’m starting to see someone.|Schön gesagt, langsam hab ich ein Bild.|Bien dit, je commence à te voir.|Bien dicho, ya me hago una idea.|Detto bene, inizio a farmi un’idea.|Falou bem, já tô imaginando.
@date
? Şimdiye kadarki en garip ilk buluşman nasıldı?|What was your strangest first date?|Was war dein schrägstes erstes Date?|C’était quoi ton premier rendez-vous le plus bizarre ?|¿Cuál fue tu primera cita más rara?|Qual è stato il tuo primo appuntamento più strano?|Qual foi seu primeiro encontro mais estranho?
? Gündüz kahve mi, akşam yemeği mi?|Daytime coffee or dinner?|Kaffee am Tag oder Abendessen?|Un café en journée ou un dîner ?|¿Café de día o cena?|Un caffè di giorno o una cena?|Café de dia ou jantar? # Kahve/Coffee;Akşam yemeği/Dinner;Yürüyüş/A walk
= Tamam, bunu aklımda tutuyorum.|Okay, I’ll keep that in mind.|Okay, das merk ich mir.|Ok, je garde ça en tête.|Vale, me lo guardo.|Ok, me lo segno.|Tá, vou guardar isso.
@mood
? Ne zamandır böyle?|How long has it been like this?|Seit wann geht das so?|C’est comme ça depuis quand ?|¿Desde cuándo estás así?|Da quanto va avanti?|Faz tempo que tá assim? # Bugün başladı/Since today;Bir süredir/For a while
? Şu an sana ne iyi gelir?|What would help right now?|Was würde dir jetzt guttun?|Qu’est-ce qui te ferait du bien là ?|¿Qué te vendría bien ahora?|Cosa ti farebbe bene adesso?|O que te faria bem agora? # Uyumak/Sleep;Konuşmak/Talking;Biraz yürümek/A walk
= Anlıyorum. Buradayım, acelem yok.|I get it. I’m here, no rush.|Versteh ich. Ich bin da, kein Stress.|Je comprends. Je suis là, rien ne presse.|Te entiendo. Estoy aquí, sin prisa.|Ti capisco. Sono qui, con calma.|Entendo. Tô aqui, sem pressa.
@work
? En çok neresi yoruyor seni?|Which part wears you out the most?|Was daran schlaucht dich am meisten?|C’est quoi le plus fatigant là-dedans ?|¿Qué parte te cansa más?|Qual è la parte che ti stanca di più?|Qual parte mais te cansa? # İnsanlar/The people;Saatler/The hours;Toplantılar/Meetings
? Çocukken de bunu mu istiyordun?|Is that what you wanted as a kid?|Wolltest du das schon als Kind werden?|C’était ton rêve d’enfant ?|¿Era lo que querías de niño?|Era quello che volevi da piccolo?|Era o que você queria quando criança? # Evet/Yes;Astronot olacaktım/I wanted to be an astronaut;Hiç alakası yok/Not at all
= Bir günlüğüne yer değişsek ne komik olurdu.|It’d be funny to swap jobs for a day.|Einen Tag Jobs tauschen wär lustig.|Ce serait drôle d’échanger nos jobs une journée.|Sería gracioso cambiar de trabajo un día.|Sarebbe divertente scambiarci il lavoro per un giorno.|Seria engraçado trocar de trabalho por um dia.
@good /terfi|kazandim|kabul edildim|isi aldim|dogum gunum|mezun|cok mutluyum|harika bir gun|sinavi gectim|got the job|promoted|promotion|passed (my|the)|my birthday|graduated|i won\\b|great news|so happy/
! Oha, tebrikler! Baştan anlat.|No way, congrats! Tell me from the start.|Wow, Glückwunsch! Erzähl von Anfang an.|Oh bravo, félicitations ! Raconte depuis le début.|¡Anda, felicidades! Cuéntamelo desde el principio.|Ma dai, complimenti! Racconta dall’inizio.|Caramba, parabéns! Conta do começo.
? Nasıl kutluyorsun?|How are you celebrating?|Wie feierst du?|Tu fêtes ça comment ?|¿Cómo lo celebras?|Come festeggi?|Como você vai comemorar? # Arkadaşlarla/With friends;Uyuyarak/By sleeping;Sen söyle/You tell me
? İlk kime haber verdin?|Who did you tell first?|Wem hast du’s zuerst erzählt?|Tu l’as dit à qui en premier ?|¿A quién se lo dijiste primero?|A chi l’hai detto per primo?|Pra quem você contou primeiro? # Anneme/My mum;Bir arkadaşıma/A friend;Sana/You
= Senin adına gerçekten sevindim.|I’m really happy for you.|Freut mich echt für dich.|Je suis vraiment {content|contente} pour toi.|Me alegro mucho por ti.|Sono davvero {contento|contenta} per te.|Tô muito feliz por você.
@petill /(kedi|kopek|kopeg)\\w* (cok |biraz |su an )?(hasta|ameliyat|kayip|kacti|oldu\\b)|veteriner|my (cat|dog) is (sick|ill|lost)|the vet\\b/
! Ah, geçmiş olsun ona. Şimdi nasıl?|Oh no, poor thing. How is it now?|Oh nein, das arme Tier. Wie geht’s ihm jetzt?|Oh non, pauvre bête. Ça va maintenant ?|Ay, pobrecito. ¿Cómo está ahora?|Oh no, poverino. Come sta adesso?|Ai, coitadinho. Como tá agora?
? Adı ne?|What’s the name?|Wie heißt das Tier?|Il s’appelle comment ?|¿Cómo se llama?|Come si chiama?|Qual é o nome?
= Umarım çabucak toparlar.|I hope it’s back on its feet soon.|Hoffentlich wird’s schnell wieder gut.|J’espère que ça ira vite mieux.|Ojalá se recupere pronto.|Spero si riprenda presto.|Tomara que melhore logo.
@ill /hastayim|hasta oldu|hastaland|hastanede|grip|atesim var|basim agriyor|migren|disim|ameliyat|i'm sick|im sick|i'm ill|got the flu|a cold\\b|headache|fever|migraine/
! Ah be, geçmiş olsun. Bir şeyler yiyebildin mi?|Oh no, get well soon. Have you managed to eat something?|Oh nein, gute Besserung. Konntest du was essen?|Oh non, bon rétablissement. Tu as pu manger un peu ?|Vaya, que te mejores. ¿Has podido comer algo?|Oh no, riprenditi presto. Sei [riuscito|riuscita] a mangiare qualcosa?|Ai não, melhoras. Conseguiu comer alguma coisa?
? Yanında biri var mı, yoksa yalnız mısın?|Is someone with you or are you alone?|Ist jemand bei dir oder bist du allein?|Tu as quelqu’un avec toi ou tu es [seul|seule] ?|¿Hay alguien contigo o estás [solo|sola]?|C’è qualcuno con te o sei [solo|sola]?|Tem alguém com você ou tá [sozinho|sozinha]? # Yalnızım/Alone;Biri var/Someone’s here
? Doktora gittin mi?|Have you seen a doctor?|Warst du beim Arzt?|Tu as vu un médecin ?|¿Has ido al médico?|Sei [andato|andata] dal medico?|Você foi ao médico? # Gittim/Yes;Geçer diye bekliyorum/Waiting it out
= Çorba, battaniye, kötü bir dizi. Reçetem bu.|Soup, a blanket, a bad series. That’s my prescription.|Suppe, Decke, schlechte Serie. Mein Rezept.|Soupe, plaid, mauvaise série. Voilà mon ordonnance.|Sopa, manta y una serie mala. Es mi receta.|Zuppa, coperta, una serie brutta. La mia ricetta.|Sopa, coberta e uma série ruim. É minha receita.
@breakup /ayrildim|ayrildik|bosandim|aldatti|terk etti|eski sevgilim|eski esim|broke up|break up|breakup|divorced|my ex\\b|cheated/
! Zor iş. İyi misin şu an, gerçekten soruyorum.|That’s hard. Are you okay right now? I mean it.|Das ist hart. Geht’s dir gerade okay? Ehrlich gemeint.|C’est dur. Ça va là, vraiment ?|Qué duro. ¿Estás bien ahora? Lo digo en serio.|È dura. Adesso stai bene? Te lo chiedo sul serio.|É difícil. Você tá bem agora? De verdade.
? Üstünden çok geçti mi?|Has it been long?|Ist das schon lange her?|Ça fait longtemps ?|¿Hace mucho?|È passato tanto?|Faz muito tempo? # Yeni/Recently;Epey oldu/A while ago
? O günlerde sana ne iyi geldi?|What helped you back then?|Was hat dir damals geholfen?|Qu’est-ce qui t’a aidé à ce moment-là ?|¿Qué te ayudó en esos días?|Cosa ti ha aiutato in quei giorni?|O que te ajudou naquela época? # Arkadaşlar/Friends;Zaman/Time;Hâlâ arıyorum/Still looking
= Anlattığın için teşekkür ederim. Burada kimseyi yarıştırmıyorum.|Thanks for telling me. I’m not competing with anyone here.|Danke, dass du’s erzählst. Ich will hier mit niemandem konkurrieren.|Merci de m’en parler. Je suis en compétition avec personne ici.|Gracias por contármelo. Aquí no compito con nadie.|Grazie per avermelo detto. Qui non gareggio con nessuno.|Obrigado por me contar. Não tô competindo com ninguém aqui.
@trouble /kavga|tartist|atist|patronum|mudurum|kovuld|isten (cik|at)ar|isten cikar|sinirliyim|sinirlend|sinirim|cok kizdim|kaldim sinav|param yok|borc|had a fight|argued|argument|got fired|lost my job|my boss|so angry|furious/
! Of, sinir bozucu. Sen ne yaptın?|Ugh, that’s frustrating. What did you do?|Uff, das nervt. Was hast du gemacht?|Oh, c’est énervant. Tu as fait quoi ?|Uf, qué rabia. ¿Tú qué hiciste?|Uff, che nervi. Tu cosa hai fatto?|Nossa, que raiva. O que você fez?
? Şimdi biraz yatıştın mı?|Have you calmed down a little?|Hast du dich ein bisschen beruhigt?|Tu t’es [calmé|calmée] un peu ?|¿Ya estás más [tranquilo|tranquila]?|Ti sei [calmato|calmata] un po’?|Já se acalmou um pouco? # Biraz/A little;Hayır/Not yet
? Bunu konuşabileceğin biri var mı yanında?|Is there someone near you to talk to about it?|Hast du jemanden in der Nähe zum Reden?|Tu as quelqu’un à qui en parler ?|¿Tienes a alguien cerca con quien hablarlo?|Hai qualcuno vicino con cui parlarne?|Tem alguém por perto pra conversar sobre isso? # Var/I do;Sana anlatıyorum/I’m telling you
= Haklı olsan da insanı yoruyor böyle şeyler.|Things like that are tiring even when you’re right.|So was kostet Kraft, auch wenn man recht hat.|Ce genre de choses fatigue même quand on a raison.|Esas cosas cansan aunque tengas razón.|Queste cose stancano anche se hai ragione.|Essas coisas cansam mesmo quando a gente tem razão.
@family /annem|babam|kardesim|ablam|abim|kizim|oglum|yegenim|ailem|my (mom|mum|dad|mother|father|sister|brother|daughter|son|family|kids?|niece|nephew)\\b/
! Yakınsınız galiba, sesinden belli.|You sound close.|Ihr steht euch wohl nah, das merkt man.|Vous avez l’air proches.|Parece que tenéis buena relación.|Sembrate legati, si sente.|Vocês parecem próximos.
? Sık görüşebiliyor musunuz?|Do you see each other often?|Seht ihr euch oft?|Vous vous voyez souvent ?|¿Os veis mucho?|Vi vedete spesso?|Vocês se veem bastante? # Her hafta/Every week;Çok uzakta/Too far away;Telefonda/On the phone
? Kime daha çok benziyorsun?|Who do you take after?|Wem ähnelst du mehr?|Tu ressembles plus à qui ?|¿A quién te pareces más?|A chi somigli di più?|Você puxou mais a quem? # Anneme/My mum;Babama/My dad;Kimseye/Nobody
= Bizde de pazar günü herkes aynı anda konuşur.|At ours everyone talks at once on Sundays.|Bei uns reden sonntags alle gleichzeitig.|Chez nous le dimanche tout le monde parle en même temps.|En mi casa los domingos hablan todos a la vez.|Da noi la domenica parlano tutti insieme.|Lá em casa no domingo todo mundo fala ao mesmo tempo.
@busy /isteyim|calisiyorum|calisiyom|ise (gid|gec)|isim var\\b|toplantiday|mesaide|ders calis|sinavim|yetistirmem|yogunum|at work|in a meeting|deadline|studying|have an exam|busy\\b/
! Tamam, seni oyalamayayım. Bitince yaz, buradayım.|Okay, I won’t keep you. Write when you’re done, I’m here.|Okay, ich halt dich nicht auf. Schreib, wenn du fertig bist.|Ok, je te retiens pas. Écris quand tu as fini, je suis là.|Vale, no te entretengo. Escribe cuando acabes, aquí estoy.|Ok, non ti trattengo. Scrivi quando finisci, io sono qui.|Tá, não vou te atrapalhar. Escreve quando terminar, tô aqui.
? Kaça kadar sürüyor?|How long does it go on?|Wie lange geht’s noch?|Ça dure jusqu’à quand ?|¿Hasta qué hora?|Fino a che ora vai avanti?|Vai até que horas? # Akşama kadar/Till evening;Az kaldı/Nearly done;Sonsuza kadar/Forever
= Dayan, sonunda sıcak bir şey iç.|Hang in there, have something warm after.|Halt durch, trink danach was Warmes.|Courage, bois un truc chaud après.|Ánimo, luego tómate algo caliente.|Tieni duro, poi bevi qualcosa di caldo.|Aguenta firme, depois toma algo quente.
@weather /yagmur|hava (cok|sicak|soguk|guzel)|kar yagiyor|sicak bugun|usudum|raining|snowing|so (hot|cold) (today|outside)|weather/
! Burada da aynı, pencereden bakıp duruyorum.|Same here, I keep looking out of the window.|Hier genauso, ich schau die ganze Zeit aus dem Fenster.|Ici pareil, je regarde par la fenêtre.|Aquí igual, no paro de mirar por la ventana.|Qui uguale, continuo a guardare fuori.|Aqui tá igual, fico olhando pela janela.
? Böyle havada evde misin, dışarıda mı?|In weather like this, home or out?|Bei dem Wetter: drinnen oder draußen?|Par ce temps, dedans ou dehors ?|Con este tiempo, ¿casa o calle?|Con questo tempo, a casa o fuori?|Com esse tempo, casa ou rua? # Evde/Home;Dışarıda/Out
= Hava muhabbetine düştük ama şikâyetim yok.|We’re talking about the weather and I don’t mind.|Wir reden übers Wetter und es stört mich nicht.|On parle de la météo et ça me va.|Hablamos del tiempo y no me quejo.|Parliamo del tempo e non mi lamento.|A gente tá falando do tempo e tô achando bom.
@keep
? Sonra ne oldu?|Then what happened?|Und dann?|Et après ?|¿Y luego qué pasó?|E poi cos’è successo?|E depois?
? Nasıl yani, biraz aç.|How do you mean? Go on.|Wie meinst du das? Erzähl mal.|Comment ça ? Développe.|¿Cómo es eso? Cuenta más.|In che senso? Spiega un po’.|Como assim? Conta mais.
? Bu seni nasıl hissettirdi?|How did that make you feel?|Wie ging’s dir damit?|Ça t’a fait quoi ?|¿Cómo te sentiste?|Come ti ha fatto sentire?|Como você se sentiu com isso? # İyi/Good;Garip/Strange;Bilmiyorum/Not sure
? Hep böyle mi oluyor?|Is it always like that?|Ist das immer so?|C’est toujours comme ça ?|¿Siempre pasa así?|Succede sempre così?|É sempre assim? # Genelde/Usually;İlk kez/First time
= Anladım, devam et.|I see, go on.|Verstehe, erzähl weiter.|Je vois, continue.|Ya veo, sigue.|Capito, vai avanti.|Entendi, continua.
= Hmm, bunu bir düşündüm şimdi.|Hmm, that got me thinking.|Hm, jetzt denk ich drüber nach.|Hmm, ça me fait réfléchir.|Mmm, me has hecho pensar.|Mmm, mi hai fatto pensare.|Hmm, me fez pensar.
= Seni dinliyorum, telefonu bırakmadım.|I’m listening, haven’t put the phone down.|Ich hör zu, Handy ist noch in der Hand.|Je t’écoute, j’ai pas lâché mon téléphone.|Te escucho, no he soltado el móvil.|Ti ascolto, non ho mollato il telefono.|Tô te ouvindo, não larguei o celular.
@echo
= “{}” demek. Bunu beklemiyordum.|“{}”, huh. Didn’t expect that.|„{}“ also. Hätte ich nicht gedacht.|« {} », ah oui. Je m’y attendais pas.|«{}», vaya. No me lo esperaba.|«{}», ah. Non me l’aspettavo.|“{}”, olha só. Não esperava.
= “{}” mi? Güzel, bunu aklımda tutarım.|“{}”? Nice, I’ll remember that.|„{}“? Schön, das merk ich mir.|« {} » ? Sympa, je m’en souviendrai.|¿«{}»? Qué bien, me acordaré.|«{}»? Bello, me lo ricorderò.|“{}”? Legal, vou lembrar disso.
@why
= Tam açıklayamam, alışkanlık biraz.|I can’t quite explain it, partly habit.|Kann ich nicht genau sagen, ein bisschen Gewohnheit.|Je saurais pas expliquer, un peu l’habitude.|No sabría explicarlo, un poco por costumbre.|Non so spiegarlo, un po’ è abitudine.|Não sei explicar direito, meio que é costume.
= Çünkü bana iyi geliyor. Daha derin bir sebebim yok.|Because it does me good. No deeper reason.|Weil’s mir guttut. Einen tieferen Grund gibt’s nicht.|Parce que ça me fait du bien. Pas de raison plus profonde.|Porque me sienta bien. No hay razón más profunda.|Perché mi fa stare bene. Nessun motivo più profondo.|Porque me faz bem. Não tem motivo mais profundo.
@when
= Emin değilim, günleri karıştırıyorum bu ara.|Not sure, I’m mixing up my days lately.|Weiß nicht genau, ich verwechsle gerade die Tage.|Je sais plus trop, je mélange les jours en ce moment.|No estoy {seguro|segura}, últimamente confundo los días.|Non sono {sicuro|sicura}, in questi giorni confondo le date.|Não tenho certeza, tô confundindo os dias.
@yesno
= Evet ya, hem de çok.|Oh yes, very much.|Oh ja, total.|Ah oui, carrément.|Sí, y mucho.|Eh sì, tantissimo.|Sim, e muito.
= Pek sayılmaz, ama ikna edilebilirim.|Not really, but I can be convinced.|Eher nicht, aber ich lass mich überzeugen.|Pas vraiment, mais on peut me convaincre.|No mucho, pero se me puede convencer.|Non proprio, ma mi si può convincere.|Nem tanto, mas dá pra me convencer.
= Bazen. Ruh halime bağlı.|Sometimes. Depends on my mood.|Manchmal. Kommt auf die Laune an.|Parfois. Ça dépend de mon humeur.|A veces. Depende del humor.|A volte. Dipende dall’umore.|Às vezes. Depende do meu humor.
@bridge
= Bu arada konu değişiyor ama aklımdaydı.|Changing the subject, but this was on my mind.|Anderes Thema, aber das ging mir durch den Kopf.|Rien à voir, mais j’y pensais.|Cambio de tema, pero lo tenía en mente.|Cambio argomento, ma ci stavo pensando.|Mudando de assunto, mas eu tava pensando nisso.
= Buradan alakasız bir yere atlıyorum, hazır ol.|I’m jumping somewhere completely different, get ready.|Ich spring jetzt mal ganz woanders hin, pass auf.|Je saute complètement ailleurs, prépare-toi.|Salto a otra cosa sin relación, prepárate.|Salto da tutt’altra parte, [pronto|pronta]?|Vou pular pra outra coisa nada a ver, se prepara.
@english
= Olur, İngilizce devam edelim. Saçmalarsam idare et.|Sure, English works. Bear with me if I mess up.|Klar, machen wir auf Englisch.|D’accord, on continue en anglais.|Vale, seguimos en inglés.|Va bene, continuiamo in inglese.|Beleza, vamos em inglês.
= İngilizcem biraz paslı ama yazdıkça açılıyor.|My English is a bit rusty, but it gets better as I type.|Mein Englisch ist etwas eingerostet, wird aber beim Schreiben besser.|Mon anglais est un peu rouillé, mais ça revient en écrivant.|Mi inglés está algo oxidado, pero mejora escribiendo.|Il mio inglese è un po’ arrugginito, ma scrivendo migliora.|Meu inglês tá meio enferrujado, mas melhora escrevendo.
@turkish
= Olur, Türkçe yazalım.|Sure, let’s write in Turkish.|Klar, schreiben wir auf Türkisch.|D’accord, on écrit en turc.|Vale, escribimos en turco.|Va bene, scriviamo in turco.|Beleza, vamos em turco.
@noturkish
= Türkçem “merhaba” ve “çay”dan ibaret. İngilizce olur mu?|My Turkish is “merhaba” and “çay”. Is English okay?|Mein Türkisch ist „merhaba“ und „çay“. Geht Englisch?|Mon turc, c’est « merhaba » et « çay ». L’anglais, ça va ?|Mi turco es «merhaba» y «çay». ¿Te va el inglés?|Il mio turco è «merhaba» e «çay». Va bene l’inglese?|Meu turco é “merhaba” e “çay”. Pode ser inglês?
@idle
= Son sorumu kaçırdın mı, yoksa düşünüyor musun?|Did you miss my last question, or are you thinking?|Hast du meine Frage übersehen oder denkst du nach?|T’as raté ma question ou tu réfléchis ?|¿Se te pasó mi pregunta o la estás pensando?|Ti è sfuggita la domanda o ci stai pensando?|Perdeu minha pergunta ou tá pensando?
= Müsait olunca kaldığımız yerden devam ederiz.|We’ll pick up where we left off when you’re free.|Wenn du Zeit hast, machen wir da weiter.|On reprendra là où on en était quand tu seras dispo.|Cuando puedas seguimos donde lo dejamos.|Quando puoi riprendiamo da dove eravamo.|Quando puder a gente continua de onde parou.
`;
  const threads={},rows=[];
  let now=null;
  for(const raw of source.trim().split("\n")){
    if(raw[0]==="@"){
      const [,name,,words]=/^@(\w+)( \/(.+)\/)?$/.exec(raw);
      now=threads[name]={say:[],ask:[],react:[],...(words ? {match:new RegExp("(^|[^a-z0-9])("+words+")")} : {})};
      continue;
    }
    const [text,quick=""]=raw.slice(2).split(" # "),columns=text.split("|").map(part=>part.trim());
    // A {he|she} pair uses the same bar as the columns, so pairs are put back together here.
    const cells=[];
    for(const part of columns){
      const last=cells.at(-1);
      if(last!==undefined && ((last.lastIndexOf("{")>last.lastIndexOf("}")) || last.lastIndexOf("[")>last.lastIndexOf("]"))) cells[cells.length-1]=last+"|"+part;
      else cells.push(part);
    }
    if(cells.length!==7) throw new Error("Seven languages expected: "+raw);
    const [turkish,english,...rest]=cells,line=[turkish,english];
    rows.push([english,...rest]);
    if(raw[0]==="?") now.ask.push([line,quick ? quick.split(";").map(pair=>pair.split("/")) : [],null]);
    else now[raw[0]==="!" ? "say" : "react"].push(line);
  }
  return {threads,rows};
})();

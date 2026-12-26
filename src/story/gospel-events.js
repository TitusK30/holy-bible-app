// The life of Jesus, event by event: the one list behind both the Story tab (line and list) and the Gospels tab.
// Together the events cover every verse of the four Gospels except Luke's preface. Order: Mark's, which follows history,
// with John's feasts around it and Luke 9–18 in Luke's own order. Days of the last week are as usually counted.
//
// # phase | from | to          (years only set the place on the line)
// title | Matthew | Mark | Luke | John | place | size (1 = biggest moments) | when | elsewhere
// when: a year pins the event to it, words are shown as they are, - shows no date. Empty: spread evenly in between.
export const GOSPEL_SRC = `
# He comes|-3|12.3
The Word in the beginning||||1:1-18||3|-
From Abraham and Adam to Christ|1:1-17||3:23-38|||3|-
John's birth is promised|||1:5-25||Jerusalem|3|-2.9
Gabriel comes to Mary|||1:26-38||Nazareth|2|-2.45
Mary visits Elizabeth|||1:39-56|||3
John is born|||1:57-80|||3
Joseph's dream|1:18-25||||Nazareth|3
Jesus is born|||2:1-7||Bethlehem|1|-1.8|Mat 1:25
The shepherds|||2:8-20||Bethlehem|3
Simeon and Anna|||2:21-38||Jerusalem|3
The wise men|2:1-12||||Bethlehem|3
Escape to Egypt|2:13-15||||Egypt|3|-1.4
Herod kills the boys of Bethlehem|2:16-18||||Bethlehem|3
Home to Nazareth|2:19-23||2:39-40||Nazareth|3|-0.9
The boy Jesus in the temple|||2:41-52||Jerusalem|3|12
# He begins|29.7|30.9
John prepares the way|3:1-12|1:1-8|3:1-18||Bethany beyond the Jordan|3
Jesus is baptized|3:13-17|1:9-11|3:21-22||Bethany beyond the Jordan|1
The temptation|4:1-11|1:12-13|4:1-13|||2
John testifies of Him||||1:19-28|Bethany beyond the Jordan|3
"Behold, the Lamb of God"||||1:29-34|Bethany beyond the Jordan|3
The first disciples||||1:35-51|Bethany beyond the Jordan|3
Water into wine||||2:1-12|Cana|2
The temple cleansed, first time||||2:13-25|Jerusalem|3
Nicodemus comes by night||||3:1-21|Jerusalem|2
"He must increase"||||3:22-36||3
John is put in prison|||3:19-20|||3
The woman at the well||||4:1-42|Sychar|2
The official's son is healed||||4:43-54|Cana|3
# In Galilee|30.9|31.5
Preaching in Galilee|4:12|1:14-15|4:14-15|||3
Rejected at Nazareth|||4:16-30||Nazareth|2
He settles in Capernaum|4:13-17||||Capernaum|3
"Come after Me"; the great catch of fish|4:18-22|1:16-20|5:1-11||Sea of Galilee|2
A demon cast out in the synagogue||1:21-28|4:31-37||Capernaum|3
Peter's mother-in-law|8:14-15|1:29-31|4:38-39||Capernaum|3
All the sick at evening|8:16-17|1:32-34|4:40-41||Capernaum|3
He prays before dawn and moves on|4:23-25|1:35-39|4:42-44|||3
A leper is cleansed|8:1-4|1:40-45|5:12-16|||3
Let down through the roof|9:1-8|2:1-12|5:17-26||Capernaum|2
Matthew is called|9:9-13|2:13-17|5:27-32||Capernaum|3
New wine, fresh wineskins|9:14-17|2:18-22|5:33-39|||3
The pool of Bethesda||||5:1-16|Jerusalem|3
The Son gives life||||5:17-47|Jerusalem|3
Lord of the Sabbath|12:1-8|2:23-28|6:1-5|||3
The withered hand|12:9-14|3:1-6|6:6-11|||3
Crowds by the sea|12:15-21|3:7-12|6:17-19||Sea of Galilee|3
The twelve are chosen|10:1-4|3:13-19|6:12-16|||2
The sermon on the mount|5:1-7:29||6:20-49||Sea of Galilee|1|31.3
"Blessed are the poor in spirit"|5:1-12||6:20-26||Sea of Galilee|3
Salt and light|5:13-16||||Sea of Galilee|3
"But I tell you"|5:17-48||6:27-36||Sea of Galilee|3
Giving, praying, fasting in secret|6:1-18||||Sea of Galilee|3
Treasures in heaven; no anxiety|6:19-34||||Sea of Galilee|3
Ask, seek, knock|7:1-12||6:37-42||Sea of Galilee|3
Two gates, two foundations|7:13-29||6:43-49||Sea of Galilee|3
The centurion's faith|8:5-13||7:1-10||Capernaum|3
The widow's son at Nain|||7:11-17||Nain|3
John sends to ask|11:2-19||7:18-35|||3
"Come to Me"|11:20-30|||||3
A sinful woman anoints His feet|||7:36-50|||3
The women who served Him|||8:1-3|||3
# Parables and wonders|31.5|32.2
A house divided|12:22-37|3:20-30||||3
The sign of Jonah|12:38-45|||||3
His mother and brothers|12:46-50|3:31-35|8:19-21|||3
The sower|13:1-23|4:1-20|8:4-15||Sea of Galilee|2
The lamp on the stand||4:21-25|8:16-18||Sea of Galilee|3
The seed that grows by itself||4:26-29|||Sea of Galilee|3
The wheat and the tares|13:24-30; 13:36-43||||Sea of Galilee|3
The mustard seed|13:31-32|4:30-32|13:18-19||Sea of Galilee|3
The leaven|13:33-35|4:33-34|13:20-21||Sea of Galilee|3
The treasure and the pearl|13:44-46||||Sea of Galilee|3
The net|13:47-52||||Sea of Galilee|3
"The foxes have holes"|8:18-22||9:57-62||Sea of Galilee|3
He calms the sea|8:23-27|4:35-41|8:22-25||Sea of Galilee|2|31.9
Demons sent into the hogs|8:28-34|5:1-20|8:26-39||Gergesa|3
Jairus's daughter; the hem|9:18-26|5:21-43|8:40-56||Capernaum|2
Two blind men and a dumb man|9:27-34||||Capernaum|3
Rejected at Nazareth again|13:53-58|6:1-6|||Nazareth|3
"The harvest is great"|9:35-38|||||3
The twelve are sent out|10:5-11:1|6:7-13|9:1-6|||3
John the Baptist is killed|14:1-12|6:14-29|9:7-9|||3
# Beyond Galilee|32.2|32.75
Feeding the five thousand|14:13-21|6:30-44|9:10-17|6:1-15|Bethsaida|1|32.27
Walking on the sea|14:22-33|6:45-52||6:16-21|Sea of Galilee|2
Healed by the fringe of His garment|14:34-36|6:53-56|||Gennesaret|3
The bread of life||||6:22-59|Capernaum|2
Many turn back||||6:60-71|Capernaum|3
What defiles a man|15:1-20|7:1-23||||3
The Canaanite woman|15:21-28|7:24-30|||Tyre|3|32.4
A deaf man hears|15:29-31|7:31-37|||Sea of Galilee|3
Feeding the four thousand|15:32-39|8:1-10|||Sea of Galilee|3
The leaven of the Pharisees|16:1-12|8:11-21||||3
A blind man at Bethsaida||8:22-26|||Bethsaida|3
"You are the Christ"|16:13-20|8:27-30|9:18-21||Caesarea Philippi|1|32.5
He tells of His death, first time|16:21-28|8:31-9:1|9:22-27|||3
The transfiguration|17:1-13|9:2-13|9:28-36|||2
The boy with a demon|17:14-21|9:14-29|9:37-43|||3
He tells of His death, second time|17:22-23|9:30-32|9:43-45|||3
The coin in the fish's mouth|17:24-27||||Capernaum|3|32.65
Who is the greatest?|18:1-5|9:33-37|9:46-48||Capernaum|3
"Do not forbid him"||9:38-41|9:49-50||Capernaum|3
Do not stumble the little ones|18:6-14|9:42-50|||Capernaum|3
Seventy times seven|18:15-35||||Capernaum|3
His brothers do not believe||||7:1-9||3
A Samaritan village turns Him away|||9:51-56|||3
# In Judea|32.75|33
At the Feast of Tabernacles||||7:10-36|Jerusalem|3|32.76
Rivers of living water||||7:37-52|Jerusalem|2
The woman caught in adultery||||7:53-8:11|Jerusalem|3
The light of the world||||8:12-30|Jerusalem|2|32.8
"Before Abraham came into being, I am"||||8:31-59|Jerusalem|3
The man born blind||||9:1-41|Jerusalem|2
The good Shepherd||||10:1-21|Jerusalem|3
The seventy are sent out|||10:1-16|||3
The seventy return with joy|||10:17-24|||3
The good Samaritan|||10:25-37|||2
Martha and Mary|||10:38-42||Bethany|3
Teach us to pray|||11:1-13|||3
A dumb demon cast out|||11:14-28|||3
Something more than Jonah|||11:29-36|||3
Woes at a Pharisee's table|||11:37-54|||3
"Do not be afraid"|||12:1-12|||3
The rich fool; do not be anxious|||12:13-34|||3
The watchful slaves|||12:35-48|||3
Fire on the earth|||12:49-59|||3
The barren fig tree|||13:1-9|||3
The bent-over woman is healed|||13:10-17|||3
At the Feast of the Dedication||||10:22-39|Jerusalem|3|32.97
# To Jerusalem|33|33.2
Beyond the Jordan||||10:40-42|Bethany beyond the Jordan|3
The narrow door|||13:22-30|||3
"How often I desired to gather your children"|||13:31-35|||3
A Sabbath meal; the last place|||14:1-14|||3
The great dinner|||14:15-24|||3
Counting the cost|||14:25-35|||3
Lost sheep, lost coin|||15:1-10|||3
The prodigal son|||15:11-32|||2
The unrighteous steward|||16:1-18|||3
The rich man and Lazarus|||16:19-31|||3
Faith like a mustard seed|||17:1-10|||3
Lazarus is raised||||11:1-44|Bethany|1|33.05
The council plots His death||||11:45-57|Jerusalem|3
Ten lepers|||17:11-19|||3
As in the days of Noah|||17:20-37|||3
The widow who would not give up|||18:1-8|||3
The Pharisee and the tax collector|||18:9-14|||3
On marriage and divorce|19:1-12|10:1-12||||3
Let the children come|19:13-15|10:13-16|18:15-17|||2
The rich young ruler|19:16-30|10:17-31|18:18-30|||3
Workers in the vineyard|20:1-16|||||3
He tells of His death, third time|20:17-19|10:32-34|18:31-34|||3
James and John ask for thrones|20:20-28|10:35-45||||3
Blind Bartimaeus|20:29-34|10:46-52|18:35-43||Jericho|3
Zaccheus|||19:1-10||Jericho|2
The ten minas|||19:11-27||Jericho|3
# The last week|33.2|33.28
Mary anoints Him|26:6-13|14:3-9||12:1-11|Bethany|2|Saturday
Jesus enters Jerusalem|21:1-11|11:1-11|19:28-40|12:12-19|Jerusalem|1|Sunday
He weeps over the city|||19:41-44||Jerusalem|3|Sunday
The fig tree is cursed|21:18-19|11:12-14|||Bethany|3|Monday
The temple is cleansed|21:12-17|11:15-19|19:45-48||Jerusalem|2|Monday
The fig tree has withered|21:20-22|11:20-26|||Bethany|3|Tuesday
By what authority?|21:23-27|11:27-33|20:1-8||Jerusalem|3|Tuesday
The two sons|21:28-32||||Jerusalem|3|Tuesday
The evil vinedressers|21:33-46|12:1-12|20:9-19||Jerusalem|3|Tuesday
The wedding feast|22:1-14||||Jerusalem|3|Tuesday
Whose image is this?|22:15-22|12:13-17|20:20-26||Jerusalem|3|Tuesday
The God of the living|22:23-33|12:18-27|20:27-40||Jerusalem|3|Tuesday
The great commandment|22:34-40|12:28-34|||Jerusalem|3|Tuesday
Whose son is the Christ?|22:41-46|12:35-37|20:41-44||Jerusalem|3|Tuesday
Woe to the scribes and Pharisees|23:1-36|12:38-40|20:45-47||Jerusalem|3|Tuesday
"Jerusalem, Jerusalem"|23:37-39||||Jerusalem|3|Tuesday
The widow's two coins||12:41-44|21:1-4||Jerusalem|3|Tuesday
Greeks seek Him; the grain of wheat||||12:20-36|Jerusalem|3|That week
Many still do not believe||||12:37-50|Jerusalem|3|That week
On the Mount of Olives|24:1-31|13:1-27|21:5-28||Jerusalem|2|Tuesday
Watch and be ready|24:32-51|13:28-37|21:29-38||Jerusalem|3|Tuesday
The ten virgins|25:1-13||||Jerusalem|3|Tuesday
The talents|25:14-30||||Jerusalem|3|Tuesday
The sheep and the goats|25:31-46||||Jerusalem|3|Tuesday
The plot to kill Him|26:1-5|14:1-2|22:1-2||Jerusalem|3|Wednesday
Judas agrees to betray Him|26:14-16|14:10-11|22:3-6||Jerusalem|3|Wednesday
# The last night|33.28|33.31
The upper room is made ready|26:17-19|14:12-16|22:7-13||Jerusalem|3|Thursday
Which of them is greatest?|||22:24-30||Jerusalem|3|Thursday
He washes their feet||||13:1-20|Jerusalem|2|Thursday
"One of you will betray Me"|26:20-25|14:17-21|22:21-23|13:21-30|Jerusalem|3|Thursday
The Lord's table|26:26-30|14:22-26|22:14-20||Jerusalem|1|Thursday|1Co 11:23-26
A new commandment||||13:31-35|Jerusalem|3|Thursday
Peter's denial is foretold|26:31-35|14:27-31|22:31-38|13:36-38|Jerusalem|3|Thursday
"I am the way"||||14:1-31|Jerusalem|3|Thursday
The true vine||||15:1-16:4|Jerusalem|3|Thursday
The Spirit of reality will come||||16:5-33|Jerusalem|3|Thursday
His prayer to the Father||||17:1-26|Jerusalem|3|Thursday
Gethsemane|26:36-46|14:32-42|22:39-46|18:1|Jerusalem|2|Thursday
He is arrested|26:47-56|14:43-52|22:47-53|18:2-12|Jerusalem|2|Thursday
# The cross|33.31|33.35
Before Annas||||18:13-14; 18:19-24|Jerusalem|3|Before dawn
Before Caiaphas and the council|26:57-68|14:53-65|22:63-65||Jerusalem|3|Before dawn
Peter denies Him|26:69-75|14:66-72|22:54-62|18:15-18; 18:25-27|Jerusalem|2|Before dawn
Condemned at daybreak|27:1-2|15:1|22:66-71||Jerusalem|3|Friday
Judas hangs himself|27:3-10||||Jerusalem|3|Friday|Act 1:18-19
Before Pilate|27:11-14|15:2-5|23:1-5|18:28-38|Jerusalem|2|Friday
Before Herod|||23:6-12||Jerusalem|3|Friday
Barabbas is chosen|27:15-26|15:6-15|23:13-25|18:39-40|Jerusalem|3|Friday
The crown of thorns|27:27-31|15:16-20||19:1-16|Jerusalem|3|Friday
Simon carries the cross|27:32|15:21|23:26-32||Jerusalem|3|Friday
The crucifixion|27:33-44|15:22-32|23:33-38|19:17-24|Jerusalem|1|Fri, 9 AM
"Today you shall be with Me in Paradise"|||23:39-43||Jerusalem|3|Friday
"Behold, your mother"||||19:25-27|Jerusalem|3|Friday
Darkness; Jesus dies|27:45-50|15:33-37|23:44-46|19:28-30|Jerusalem|1|Fri, 3 PM
The veil is split|27:51-56|15:38-41|23:45-49||Jerusalem|3|Fri, 3 PM
Blood and water||||19:31-37|Jerusalem|3|Friday
The burial|27:57-61|15:42-47|23:50-56|19:38-42|Jerusalem|2|Friday
The tomb is sealed and guarded|27:62-66||||Jerusalem|3|Saturday
# He lives|33.35|33.4
The resurrection|28:1-8|16:1-8|24:1-11|20:1-2|Jerusalem|1|Sunday
Peter and John run to the tomb|||24:12|20:3-10|Jerusalem|3|Sunday
Mary Magdalene sees Him||16:9-11||20:11-18|Jerusalem|2|Sunday
The women hold His feet|28:9-10||||Jerusalem|3|Sunday
The guards are paid to lie|28:11-15||||Jerusalem|3|Sunday
On the way to Emmaus||16:12-13|24:13-35||Emmaus|2|Sunday
He appears to Peter|||24:34||Jerusalem|3|Sunday|1Co 15:5
He comes to the disciples||16:14|24:36-49|20:19-23|Jerusalem|2|Sunday
Thomas believes||||20:24-31|Jerusalem|3|8 days later
Breakfast by the sea||||21:1-14|Sea of Galilee|3|In 40 days
"Do you love Me?"||||21:15-25|Sea of Galilee|3|In 40 days
"Disciple all the nations"|28:16-20|16:15-18||||2|In 40 days
Seen by over five hundred; by James||||||3|In 40 days|1Co 15:6-7
The ascension||16:19-20|24:50-53||Bethany|1|After 40 days|Act 1:3-11
`;

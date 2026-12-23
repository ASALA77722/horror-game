import ESpeakNg from 'espeak-ng';
import fs from 'node:fs/promises';

const lines = {
  intro: 'Papa… c’est Élise. La vieille dame m’a enfermée dans une cage. Elle habite la maison au bout de la route. S’il te plaît… viens me chercher.', children: 'Elle a emmené une petite fille. La maison est au bout de la route.',
  un: 'Un…', deux: 'Deux…', trois: 'Trois…', quatre: 'Quatre…', cinq: 'Cinq…',
  found: 'Trouvé.', observed: 'Tu ne retrouveras pas ta fille, Thomas.', why: 'Pourquoi tu cours ?',
  hiding: 'Je sais que tu es là…', imitation: 'Papa, c’est moi.', exit: 'Tu peux sortir maintenant.', gone: 'Elle est partie.', next: 'Je suis cachée dans la pièce à côté.', open: 'Ouvre-moi, j’ai peur.',
  question: 'Combien êtes-vous ?', tape: 'Madame Veyre a emmené Élise. Elle la garde dans une cage, dans sa maison. Il faut retrouver la clé.',
  forgotten: 'Tu es venu pour ta fille…', again: 'Tu ne l’emmèneras pas.', remember: 'Tu crois qu’elle t’attend encore ?', play: 'Je voulais simplement jouer.', breath: 'Tu respires trop fort.', place: 'Tu te caches toujours au même endroit.', wait: 'Elle t’attend depuis longtemps.', count: 'Je vais compter jusqu’à cinq.', behind: 'Ne regarde pas derrière toi.', beside: 'Je suis juste à côté.', eyes: 'Tu peux ouvrir les yeux maintenant.', thanks: 'Merci de ne pas m’avoir oubliée.', recognition: 'Élise… je vais te sortir de là.', 'bus-exit': 'La maison de Madame Veyre est au-delà de l’école. Je dois retrouver Élise.', rescue: 'Papa ! Je savais que tu viendrais.', key: 'La clé de la cage. Je peux maintenant libérer Élise.',
};
await fs.mkdir('public/audio',{recursive:true});
for (const [id,text] of Object.entries(lines)) {
  const output=`/${id}.wav`;
  const male=id==='recognition'||id==='bus-exit'||id==='key';const child=id==='intro'||id==='rescue';const engine=await ESpeakNg({arguments:['-v',male?'fr+m3':child?'fr+f4':'fr+f3','-s',male?'135':child?'145':'125','-p',male?'48':child?'78':'68','-a','85','-w',output,text]});
  const data=engine.FS.readFile(output);await fs.writeFile(`public/audio/${id}.wav`,data);console.log(id,data.length);
}

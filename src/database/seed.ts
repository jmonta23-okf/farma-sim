import { db } from './db';
import type { DrugProduct, Patient, EPrescription } from '../types/models';
import { generateId } from '../lib/utils';

function futureDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

function pastDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

// ═══════════════════════════════════════════════
// 100+ MEDICAMENTS
// ═══════════════════════════════════════════════
const drugs: DrugProduct[] = [
  // ── ANALGÈSICS I ANTIPIRÉTICS (N02) ──
  // TC01: el paracetamol 1g NO porta B01AA07 a interactionsWith (coherent amb 712002 i 712003).
  // L'ús continuat o a dosis altes de paracetamol pot potenciar l'INR (fitxa tècnica Sintrom, sec. 4.5):
  // es documenta al feedback de TC01 i no es dispara com una alerta idèntica a la d'un AINE.
  { id: generateId(), cn: '712001', name: 'Paracetamol 1g comp.', activePrinciple: 'Paracetamol', atcCode: 'N02BE01', category: 'EFP', symbols: [], price: 2.50, iva: 4, stock: 250, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712002', name: 'Paracetamol 500mg comp.', activePrinciple: 'Paracetamol', atcCode: 'N02BE01', category: 'EFP', symbols: [], price: 1.80, iva: 4, stock: 300, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712003', name: 'Paracetamol 100mg/ml sol. oral', activePrinciple: 'Paracetamol', atcCode: 'N02BE01', category: 'EFP', symbols: [], price: 3.20, iva: 4, stock: 100, expirationDate: futureDate(180), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712004', name: 'Nolotil 575mg càpsules', activePrinciple: 'Metamizol', atcCode: 'N02BB02', category: 'RX', symbols: [], price: 4.10, iva: 4, stock: 180, expirationDate: futureDate(300), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712005', name: 'Nolotil 2g/5ml ampolles', activePrinciple: 'Metamizol', atcCode: 'N02BB02', category: 'RX', symbols: ['fred'], price: 6.50, iva: 4, stock: 50, expirationDate: futureDate(200), interactionsWith: ['B01AA07'], sigreBin: 'yellow' },
  // ── AINE (M01) ──
  { id: generateId(), cn: '712006', name: 'Ibuprofèn 600mg comp.', activePrinciple: 'Ibuprofen', atcCode: 'M01AE01', category: 'RX', symbols: [], price: 2.80, iva: 4, stock: 200, expirationDate: futureDate(365), interactionsWith: ['B01AA07', 'N02BA01'], sigreBin: 'white' },
  { id: generateId(), cn: '712007', name: 'Ibuprofèn 400mg comp.', activePrinciple: 'Ibuprofen', atcCode: 'M01AE01', category: 'EFP', symbols: [], price: 2.20, iva: 4, stock: 250, expirationDate: futureDate(300), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712008', name: 'Ibuprofèn 20mg/ml susp. oral', activePrinciple: 'Ibuprofen', atcCode: 'M01AE01', category: 'EFP', symbols: [], price: 4.50, iva: 4, stock: 80, expirationDate: futureDate(250), interactionsWith: ['B01AA07'], sigreBin: 'yellow' },
  { id: generateId(), cn: '712009', name: 'Enantyum 25mg comp.', activePrinciple: 'Dexketoprofen', atcCode: 'M01AE17', category: 'RX', symbols: [], price: 5.80, iva: 4, stock: 120, expirationDate: futureDate(400), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712010', name: 'Naproxèn 500mg comp.', activePrinciple: 'Naproxen', atcCode: 'M01AE02', category: 'RX', symbols: [], price: 3.40, iva: 4, stock: 90, expirationDate: futureDate(280), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712011', name: 'Diclofenac 50mg comp.', activePrinciple: 'Diclofenac', atcCode: 'M01AB05', category: 'RX', symbols: [], price: 3.10, iva: 4, stock: 100, expirationDate: futureDate(350), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712012', name: 'Voltarèn Emulgel 10mg/g', activePrinciple: 'Diclofenac', atcCode: 'M02AA15', category: 'EFP', symbols: ['fotosensibilitat'], price: 8.90, iva: 10, stock: 60, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712013', name: 'Aspirina 500mg comp.', activePrinciple: 'Àcid acetilsalicílic', atcCode: 'N02BA01', category: 'EFP', symbols: [], price: 3.00, iva: 4, stock: 170, expirationDate: futureDate(400), interactionsWith: ['B01AA07', 'M01AE01'], sigreBin: 'white' },
  // ── ANTIBIÒTICS (J01) ──
  { id: generateId(), cn: '712014', name: 'Amoxicil·lina 500mg càpsules', activePrinciple: 'Amoxicil·lina', atcCode: 'J01CA04', category: 'RX', symbols: [], price: 3.60, iva: 4, stock: 140, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712015', name: 'Amoxicil·lina/Clavulànic 875/125mg', activePrinciple: 'Amoxicil·lina + Àcid clavulànic', atcCode: 'J01CR02', category: 'RX', symbols: [], price: 4.20, iva: 4, stock: 120, expirationDate: futureDate(250), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712016', name: 'Azitromicina 500mg comp.', activePrinciple: 'Azitromicina', atcCode: 'J01FA10', category: 'RX', symbols: [], price: 5.50, iva: 4, stock: 80, expirationDate: futureDate(400), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712017', name: 'Ciprofloxacina 500mg comp.', activePrinciple: 'Ciprofloxacina', atcCode: 'J01MA02', category: 'RX', symbols: ['fotosensibilitat'], price: 4.80, iva: 4, stock: 70, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712018', name: 'Cefalexina 500mg càpsules', activePrinciple: 'Cefalexina', atcCode: 'J01DB01', category: 'RX', symbols: [], price: 4.90, iva: 4, stock: 60, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712019', name: 'Clindamicina 300mg càpsules', activePrinciple: 'Clindamicina', atcCode: 'J01FF01', category: 'RX', symbols: [], price: 6.20, iva: 4, stock: 45, expirationDate: futureDate(280), interactionsWith: [], sigreBin: 'white' },
  // ── ANTICOAGULANTS I CARDIOVASCULAR (B01, C) ──
  // ATC corregit: B01AA07 = acenocumarol (B01AA04 correspon a fenprocumona)
  { id: generateId(), cn: '712020', name: 'Sintrom 4mg comp.', activePrinciple: 'Acenocumarol', atcCode: 'B01AA07', category: 'RX', symbols: [], price: 2.90, iva: 4, stock: 90, expirationDate: futureDate(250), interactionsWith: ['M01AE01', 'N02BA01', 'N02BB02', 'J01CR02', 'J01FA10'], sigreBin: 'white' },
  { id: generateId(), cn: '712021', name: 'Adiro 100mg comp.', activePrinciple: 'Àcid acetilsalicílic', atcCode: 'B01AC06', category: 'RX', symbols: [], price: 1.80, iva: 4, stock: 200, expirationDate: futureDate(400), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712022', name: 'Enalapril 20mg comp.', activePrinciple: 'Enalapril', atcCode: 'C09AA02', category: 'RX', symbols: [], price: 2.10, iva: 4, stock: 180, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712023', name: 'Amlodipina 5mg comp.', activePrinciple: 'Amlodipina', atcCode: 'C08CA01', category: 'RX', symbols: [], price: 2.30, iva: 4, stock: 160, expirationDate: futureDate(380), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712024', name: 'Atorvastatina 20mg comp.', activePrinciple: 'Atorvastatina', atcCode: 'C10AA05', category: 'RX', symbols: [], price: 3.50, iva: 4, stock: 140, expirationDate: futureDate(400), interactionsWith: ['J01FA10'], sigreBin: 'white' },
  { id: generateId(), cn: '712025', name: 'Simvastatina 20mg comp.', activePrinciple: 'Simvastatina', atcCode: 'C10AA01', category: 'EFG', symbols: [], price: 2.80, iva: 4, stock: 130, expirationDate: futureDate(350), interactionsWith: ['J01FA10'], sigreBin: 'white' },
  { id: generateId(), cn: '712026', name: 'Losartan 50mg comp.', activePrinciple: 'Losartan', atcCode: 'C09CA01', category: 'RX', symbols: [], price: 3.20, iva: 4, stock: 110, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712027', name: 'Bisoprolol 5mg comp.', activePrinciple: 'Bisoprolol', atcCode: 'C07AB07', category: 'RX', symbols: [], price: 2.60, iva: 4, stock: 100, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712028', name: 'Furosemida 40mg comp.', activePrinciple: 'Furosemida', atcCode: 'C03CA01', category: 'RX', symbols: [], price: 1.90, iva: 4, stock: 120, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  // ── ANSIOLÍTICS I HIPNÒTICS (N05B, N05C) ──
  { id: generateId(), cn: '712029', name: 'Alprazolam 0.5mg comp.', activePrinciple: 'Alprazolam', atcCode: 'N05BA12', category: 'PSICO', symbols: ['conduccio'], price: 2.50, iva: 4, stock: 80, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712030', name: 'Alprazolam 1mg comp.', activePrinciple: 'Alprazolam', atcCode: 'N05BA12', category: 'PSICO', symbols: ['conduccio'], price: 3.80, iva: 4, stock: 60, expirationDate: futureDate(280), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712031', name: 'Diazepam 5mg comp.', activePrinciple: 'Diazepam', atcCode: 'N05BA01', category: 'PSICO', symbols: ['conduccio'], price: 2.20, iva: 4, stock: 70, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712032', name: 'Lorazepam 1mg comp.', activePrinciple: 'Lorazepam', atcCode: 'N05BA06', category: 'PSICO', symbols: ['conduccio'], price: 2.80, iva: 4, stock: 65, expirationDate: futureDate(320), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712033', name: 'Zolpidem 10mg comp.', activePrinciple: 'Zolpidem', atcCode: 'N05CF02', category: 'PSICO', symbols: ['conduccio'], price: 3.50, iva: 4, stock: 50, expirationDate: futureDate(280), interactionsWith: [], sigreBin: 'white' },
  // ── ESTUPEFAENTS (N02A) ──
  { id: generateId(), cn: '712034', name: 'Morfina 10mg comp. alliberament ràpid', activePrinciple: 'Morfina', atcCode: 'N02AA01', category: 'ESTUP', symbols: ['conduccio'], price: 8.50, iva: 4, stock: 25, expirationDate: futureDate(200), interactionsWith: ['N05BA12', 'N05BA01'], sigreBin: 'yellow' },
  { id: generateId(), cn: '712035', name: 'Morfina 30mg comp. retard', activePrinciple: 'Morfina', atcCode: 'N02AA01', category: 'ESTUP', symbols: ['conduccio'], price: 12.00, iva: 4, stock: 15, expirationDate: futureDate(180), interactionsWith: ['N05BA12'], sigreBin: 'yellow' },
  { id: generateId(), cn: '712036', name: 'Fentanil 25mcg/h pegat', activePrinciple: 'Fentanil', atcCode: 'N02AB03', category: 'ESTUP', symbols: ['conduccio'], price: 22.00, iva: 4, stock: 10, expirationDate: futureDate(250), interactionsWith: ['N05BA12'], sigreBin: 'yellow' },
  { id: generateId(), cn: '712037', name: 'Tramadol 50mg càpsules', activePrinciple: 'Tramadol', atcCode: 'N02AX02', category: 'PSICO', symbols: ['conduccio'], price: 4.50, iva: 4, stock: 55, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712038', name: 'Codeïna/Paracetamol 30/500mg', activePrinciple: 'Codeïna + Paracetamol', atcCode: 'N02AA59', category: 'PSICO', symbols: ['conduccio'], price: 5.20, iva: 4, stock: 40, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  // ── ANTIDEPRESSIUS (N06A) ──
  { id: generateId(), cn: '712039', name: 'Sertralina 50mg comp.', activePrinciple: 'Sertralina', atcCode: 'N06AB06', category: 'RX', symbols: [], price: 3.20, iva: 4, stock: 90, expirationDate: futureDate(400), interactionsWith: ['N02AX02'], sigreBin: 'white' },
  { id: generateId(), cn: '712040', name: 'Escitalopram 10mg comp.', activePrinciple: 'Escitalopram', atcCode: 'N06AB10', category: 'RX', symbols: [], price: 4.50, iva: 4, stock: 85, expirationDate: futureDate(350), interactionsWith: ['N02AX02'], sigreBin: 'white' },
  { id: generateId(), cn: '712041', name: 'Fluoxetina 20mg càpsules', activePrinciple: 'Fluoxetina', atcCode: 'N06AB03', category: 'RX', symbols: [], price: 2.90, iva: 4, stock: 100, expirationDate: futureDate(380), interactionsWith: ['N02AX02'], sigreBin: 'white' },
  { id: generateId(), cn: '712042', name: 'Duloxetina 60mg càpsules', activePrinciple: 'Duloxetina', atcCode: 'N06AX21', category: 'RX', symbols: [], price: 7.80, iva: 4, stock: 50, expirationDate: futureDate(300), interactionsWith: ['N02AX02'], sigreBin: 'white' },
  // ── ANTIDIABÈTICS (A10) ──
  { id: generateId(), cn: '712043', name: 'Metformina 850mg comp.', activePrinciple: 'Metformina', atcCode: 'A10BA02', category: 'RX', symbols: [], price: 1.80, iva: 4, stock: 200, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712044', name: 'Insulina Lantus 100UI/ml pluma', activePrinciple: 'Insulina glargina', atcCode: 'A10AE04', category: 'RX', symbols: ['fred'], price: 32.50, iva: 4, stock: 40, expirationDate: futureDate(180), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712045', name: 'Glibenclamida 5mg comp.', activePrinciple: 'Glibenclamida', atcCode: 'A10BB01', category: 'RX', symbols: [], price: 2.10, iva: 4, stock: 75, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  // ── ANTIÀCIDS I PROTECTORS GÀSTRICS (A02) ──
  { id: generateId(), cn: '712046', name: 'Omeprazol 20mg càpsules', activePrinciple: 'Omeprazol', atcCode: 'A02BC01', category: 'EFG', symbols: [], price: 2.50, iva: 4, stock: 250, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712047', name: 'Pantoprazol 40mg comp.', activePrinciple: 'Pantoprazol', atcCode: 'A02BC02', category: 'RX', symbols: [], price: 4.20, iva: 4, stock: 130, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712048', name: 'Almax 1.5g sobres', activePrinciple: 'Almagate', atcCode: 'A02AD04', category: 'EFP', symbols: [], price: 6.90, iva: 10, stock: 80, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  // ── ANTIHISTAMÍNICS (R06) ──
  { id: generateId(), cn: '712049', name: 'Cetirizina 10mg comp.', activePrinciple: 'Cetirizina', atcCode: 'R06AE07', category: 'EFP', symbols: ['conduccio'], price: 3.80, iva: 10, stock: 120, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712050', name: 'Loratadina 10mg comp.', activePrinciple: 'Loratadina', atcCode: 'R06AX13', category: 'EFP', symbols: [], price: 3.50, iva: 10, stock: 150, expirationDate: futureDate(380), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712051', name: 'Ebastina 20mg comp.', activePrinciple: 'Ebastina', atcCode: 'R06AX22', category: 'RX', symbols: [], price: 5.20, iva: 4, stock: 70, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  // ── RESPIRATORI (R03, R05) ──
  { id: generateId(), cn: '712052', name: 'Salbutamol 100mcg inhalador', activePrinciple: 'Salbutamol', atcCode: 'R03AC02', category: 'RX', symbols: [], price: 4.20, iva: 4, stock: 60, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712053', name: 'Budesonida/Formoterol inh.', activePrinciple: 'Budesonida + Formoterol', atcCode: 'R03AK07', category: 'RX', symbols: [], price: 28.50, iva: 4, stock: 35, expirationDate: futureDate(250), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712054', name: 'Acetilcisteïna 600mg sobres', activePrinciple: 'Acetilcisteïna', atcCode: 'R05CB01', category: 'EFP', symbols: [], price: 5.80, iva: 10, stock: 100, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712055', name: 'Montelukast 10mg comp.', activePrinciple: 'Montelukast', atcCode: 'R03DC03', category: 'RX', symbols: [], price: 6.50, iva: 4, stock: 55, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  // ── DERMATOLOGIA (D) ──
  { id: generateId(), cn: '712056', name: 'Betametasona 0.05% crema', activePrinciple: 'Betametasona', atcCode: 'D07AC01', category: 'RX', symbols: ['fotosensibilitat'], price: 4.80, iva: 4, stock: 45, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712057', name: 'Clotrimazol 1% crema', activePrinciple: 'Clotrimazol', atcCode: 'D01AC01', category: 'EFP', symbols: [], price: 5.20, iva: 10, stock: 60, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712058', name: 'Mupirocina 2% pomada', activePrinciple: 'Mupirocina', atcCode: 'D06AX09', category: 'RX', symbols: [], price: 6.80, iva: 4, stock: 35, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712059', name: 'Àcid fusídic 2% crema', activePrinciple: 'Àcid fusídic', atcCode: 'D06AX01', category: 'RX', symbols: [], price: 5.50, iva: 4, stock: 40, expirationDate: futureDate(280), interactionsWith: [], sigreBin: 'white' },
  // ── OFTALMOLOGIA (S01) ──
  { id: generateId(), cn: '712060', name: 'Tobramicina 3mg/ml col·liri', activePrinciple: 'Tobramicina', atcCode: 'S01AA12', category: 'RX', symbols: ['fred'], price: 4.90, iva: 4, stock: 50, expirationDate: futureDate(200), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712061', name: 'Llàgrimes artificials 0.3%', activePrinciple: 'Hipromelosa', atcCode: 'S01XA20', category: 'EFP', symbols: [], price: 7.50, iva: 10, stock: 80, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  // ── HORMONES I TIROIDES (H) ──
  { id: generateId(), cn: '712062', name: 'Levotiroxina 50mcg comp.', activePrinciple: 'Levotiroxina', atcCode: 'H03AA01', category: 'RX', symbols: [], price: 2.40, iva: 4, stock: 120, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712063', name: 'Prednisona 5mg comp.', activePrinciple: 'Prednisona', atcCode: 'H02AB07', category: 'RX', symbols: [], price: 2.80, iva: 4, stock: 90, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712064', name: 'Dexametasona 4mg comp.', activePrinciple: 'Dexametasona', atcCode: 'H02AB02', category: 'RX', symbols: [], price: 3.50, iva: 4, stock: 60, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  // ── ANTIEPILÈPTICS (N03) ──
  { id: generateId(), cn: '712065', name: 'Valproat 500mg comp.', activePrinciple: 'Àcid valproic', atcCode: 'N03AG01', category: 'RX', symbols: ['conduccio'], price: 4.60, iva: 4, stock: 55, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712066', name: 'Carbamazepina 200mg comp.', activePrinciple: 'Carbamazepina', atcCode: 'N03AF01', category: 'RX', symbols: ['conduccio', 'fotosensibilitat'], price: 3.80, iva: 4, stock: 65, expirationDate: futureDate(300), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712067', name: 'Pregabalina 75mg càpsules', activePrinciple: 'Pregabalina', atcCode: 'N03AX16', category: 'RX', symbols: ['conduccio'], price: 5.90, iva: 4, stock: 70, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  // ═══════════════════════════════════════════════
  // PARAFARMÀCIA (PARA) — 44 productes
  // ═══════════════════════════════════════════════

  // ── DERMOFARMÀCIA (21% IVA) ──
  { id: generateId(), cn: '712068', name: 'Protector solar SPF50+ 200ml', activePrinciple: '-', atcCode: 'D02BA', category: 'PARA', symbols: [], price: 18.90, iva: 21, stock: 40, expirationDate: futureDate(600), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712069', name: 'Crema hidratant pell atòpica 200ml', activePrinciple: '-', atcCode: 'D02AX', category: 'PARA', symbols: [], price: 14.50, iva: 21, stock: 50, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '199100', name: 'Protector solar SPF30 250ml', activePrinciple: '-', atcCode: 'D02BA', category: 'PARA', symbols: [], price: 14.90, iva: 21, stock: 35, expirationDate: futureDate(550), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '199101', name: 'Crema antiaging retinol 50ml', activePrinciple: 'Retinol', atcCode: 'D02AX', category: 'PARA', symbols: ['fotosensibilitat'], price: 29.90, iva: 21, stock: 20, expirationDate: futureDate(450), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '199102', name: 'Crema de mans regeneradora 100ml', activePrinciple: '-', atcCode: 'D02AX', category: 'PARA', symbols: [], price: 6.90, iva: 21, stock: 60, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '199103', name: 'Loció corporal hidratant 400ml', activePrinciple: '-', atcCode: 'D02AX', category: 'PARA', symbols: [], price: 8.50, iva: 21, stock: 45, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '199104', name: 'Bàlsam labial protector SPF15', activePrinciple: '-', atcCode: 'D02BA', category: 'PARA', symbols: [], price: 3.50, iva: 21, stock: 80, expirationDate: futureDate(700), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '199105', name: 'Gel d\'àloe vera pur 250ml', activePrinciple: 'Aloe vera', atcCode: 'D02AX', category: 'PARA', symbols: [], price: 9.90, iva: 21, stock: 35, expirationDate: futureDate(550), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712106', name: 'Sèrum facial vitàmina C 30ml', activePrinciple: 'Àcid ascòrbic', atcCode: 'D02AX', category: 'PARA', symbols: ['fotosensibilitat'], price: 22.50, iva: 21, stock: 25, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712107', name: 'Crema hidratant facial SPF15 50ml', activePrinciple: '-', atcCode: 'D02BA', category: 'PARA', symbols: [], price: 12.90, iva: 21, stock: 40, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712108', name: 'Aigua micel·lar netejadora 400ml', activePrinciple: '-', atcCode: 'D02AX', category: 'PARA', symbols: [], price: 7.50, iva: 21, stock: 55, expirationDate: futureDate(600), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712109', name: 'Contorn d\'ulls reafirmant 30ml', activePrinciple: 'Cafeïna', atcCode: 'D02AX', category: 'PARA', symbols: [], price: 16.50, iva: 21, stock: 30, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },

  // ── HIGIENE PERSONAL (21% IVA) ──
  { id: generateId(), cn: '712070', name: 'Pasta de dents anticàries 100ml', activePrinciple: 'Fluorur sòdic', atcCode: 'A01AA01', category: 'PARA', symbols: [], price: 5.80, iva: 21, stock: 100, expirationDate: futureDate(700), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712071', name: 'Gel desinfectant mans 500ml', activePrinciple: 'Etanol 70%', atcCode: 'D08AX', category: 'PARA', symbols: [], price: 6.20, iva: 21, stock: 80, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712110', name: 'Xampú anticaspa 300ml', activePrinciple: 'Ketoconazole', atcCode: 'D01AC08', category: 'PARA', symbols: [], price: 6.50, iva: 21, stock: 45, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712111', name: 'Sabó líquid neutre 500ml', activePrinciple: '-', atcCode: 'D08AX', category: 'PARA', symbols: [], price: 4.90, iva: 21, stock: 70, expirationDate: futureDate(600), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712112', name: 'Desodorant roll-on antitranspirant 50ml', activePrinciple: '-', atcCode: 'D08AX', category: 'PARA', symbols: [], price: 3.80, iva: 21, stock: 65, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712113', name: 'Col·lutori bucal antisèptic 500ml', activePrinciple: 'Clorhexidina', atcCode: 'A01AA03', category: 'PARA', symbols: [], price: 5.50, iva: 21, stock: 50, expirationDate: futureDate(450), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712114', name: 'Xampú suau ús diari 400ml', activePrinciple: '-', atcCode: 'D01AE', category: 'PARA', symbols: [], price: 5.20, iva: 21, stock: 60, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712115', name: 'Gel de dutxa nutritiu 500ml', activePrinciple: '-', atcCode: 'D08AX', category: 'PARA', symbols: [], price: 4.50, iva: 21, stock: 75, expirationDate: futureDate(550), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712116', name: 'Raspall de dents suau adult', activePrinciple: '-', atcCode: 'A01AA', category: 'PARA', symbols: [], price: 2.90, iva: 21, stock: 120, expirationDate: futureDate(800), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712117', name: 'Fil dental cera 50m', activePrinciple: '-', atcCode: 'A01AA', category: 'PARA', symbols: [], price: 3.20, iva: 21, stock: 85, expirationDate: futureDate(700), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712118', name: 'Sabó íntim equilibrat pH 250ml', activePrinciple: 'Àcid làctic', atcCode: 'D08AX', category: 'PARA', symbols: [], price: 5.80, iva: 21, stock: 40, expirationDate: futureDate(450), interactionsWith: [], sigreBin: 'white' },

  // ── DIETÈTICA I SUPLEMENTS (10% IVA) ──
  { id: generateId(), cn: '712072', name: 'Col·lagen + Magnesi comp. 60u', activePrinciple: 'Col·lagen hidrolitzat', atcCode: 'A12CC', category: 'PARA', symbols: [], price: 12.90, iva: 10, stock: 45, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712073', name: 'Vitamina D3 1000UI gotes 30ml', activePrinciple: 'Colecalciferol', atcCode: 'A11CC05', category: 'PARA', symbols: [], price: 8.50, iva: 10, stock: 55, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712074', name: 'Probiòtics 10 soques càpsules 30u', activePrinciple: 'Lactobacillus + Bifidobacterium', atcCode: 'A07FA', category: 'PARA', symbols: ['fred'], price: 16.80, iva: 10, stock: 30, expirationDate: futureDate(200), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712075', name: 'Melatonina 1.9mg comp. 60u', activePrinciple: 'Melatonina', atcCode: 'N05CH01', category: 'PARA', symbols: [], price: 9.90, iva: 10, stock: 60, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712119', name: 'Omega 3 1000mg càpsules 60u', activePrinciple: 'Àcids grassos omega-3', atcCode: 'C10AX06', category: 'PARA', symbols: [], price: 14.50, iva: 10, stock: 35, expirationDate: futureDate(450), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712120', name: 'Magnesi 375mg comp. 60u', activePrinciple: 'Magnesi', atcCode: 'A12CC', category: 'PARA', symbols: [], price: 9.90, iva: 10, stock: 40, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712121', name: 'Vitamina C 500mg comp. 60u', activePrinciple: 'Àcid ascòrbic', atcCode: 'A11GA01', category: 'PARA', symbols: [], price: 7.50, iva: 10, stock: 65, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712122', name: 'Complex B12 1000mcg comp. 30u', activePrinciple: 'Cianocobalamina', atcCode: 'A11DA01', category: 'PARA', symbols: [], price: 11.90, iva: 10, stock: 35, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712123', name: 'Ferro glicinat 10mg comp. 30u', activePrinciple: 'Ferro (II) glicinat', atcCode: 'B03AA', category: 'PARA', symbols: [], price: 10.50, iva: 10, stock: 30, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712124', name: 'Spirulina orgànica 500mg comp. 120u', activePrinciple: 'Spirulina platensis', atcCode: 'A11AA', category: 'PARA', symbols: [], price: 15.90, iva: 10, stock: 25, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712125', name: 'Calci + Vit D3 comp. 60u', activePrinciple: 'Calci + Colecalciferol', atcCode: 'A12AX', category: 'PARA', symbols: [], price: 8.90, iva: 10, stock: 45, expirationDate: futureDate(450), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712126', name: 'Àcid fòlic 400mcg comp. 60u', activePrinciple: 'Àcid fòlic', atcCode: 'B03BB01', category: 'PARA', symbols: [], price: 6.50, iva: 10, stock: 50, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },

  // ── NUTRICIÓ INFANTIL (4% IVA) ──
  { id: generateId(), cn: '712127', name: 'Llet maternitzada 1 (0-6m) 800g', activePrinciple: '-', atcCode: 'V06DA', category: 'PARA', symbols: [], price: 22.90, iva: 4, stock: 20, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712128', name: 'Llet maternitzada 2 (6-12m) 800g', activePrinciple: '-', atcCode: 'V06DA', category: 'PARA', symbols: [], price: 21.50, iva: 4, stock: 18, expirationDate: futureDate(280), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712129', name: 'Llet de continuïtat 3 (12m+) 800g', activePrinciple: '-', atcCode: 'V06DA', category: 'PARA', symbols: [], price: 19.90, iva: 4, stock: 22, expirationDate: futureDate(320), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712130', name: 'Farinetes 8 cereals 300g', activePrinciple: '-', atcCode: 'V06DC', category: 'PARA', symbols: [], price: 6.90, iva: 4, stock: 30, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712131', name: 'Pot de fruita ecològica 4m+ 190g', activePrinciple: '-', atcCode: 'V06DC', category: 'PARA', symbols: [], price: 2.90, iva: 4, stock: 50, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },

  // ── CURA I ORTOPÈDIA (21% IVA) ──
  { id: generateId(), cn: '712132', name: 'Benes elàstiques 10cmx5m', activePrinciple: '-', atcCode: 'V07A', category: 'PARA', symbols: [], price: 3.90, iva: 21, stock: 50, expirationDate: futureDate(800), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712133', name: 'Tiretes cura 20u', activePrinciple: '-', atcCode: 'V07A', category: 'PARA', symbols: [], price: 2.50, iva: 21, stock: 100, expirationDate: futureDate(900), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712134', name: 'Termòmetre digital', activePrinciple: '-', atcCode: 'V07A', category: 'PARA', symbols: [], price: 8.90, iva: 21, stock: 25, expirationDate: futureDate(700), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712135', name: 'Mascaretes quirúrgiques 50u', activePrinciple: '-', atcCode: 'V07A', category: 'PARA', symbols: [], price: 7.50, iva: 21, stock: 60, expirationDate: futureDate(800), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712136', name: 'Guants nitril sense làtex 100u', activePrinciple: '-', atcCode: 'V07A', category: 'PARA', symbols: [], price: 11.90, iva: 21, stock: 40, expirationDate: futureDate(800), interactionsWith: [], sigreBin: 'white' },
  // ── UROLOGIA (G04) ──
  { id: generateId(), cn: '712076', name: 'Tamsulosina 0.4mg càpsules', activePrinciple: 'Tamsulosina', atcCode: 'G04CA02', category: 'RX', symbols: ['conduccio'], price: 4.20, iva: 4, stock: 70, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712077', name: 'Finasterida 5mg comp.', activePrinciple: 'Finasterida', atcCode: 'G04CB01', category: 'RX', symbols: [], price: 5.80, iva: 4, stock: 50, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  // ── ANTITROMBOTICS (B01) ──
  { id: generateId(), cn: '712078', name: 'Clopidogrel 75mg comp.', activePrinciple: 'Clopidogrel', atcCode: 'B01AC04', category: 'RX', symbols: [], price: 3.60, iva: 4, stock: 80, expirationDate: futureDate(350), interactionsWith: ['A02BC01'], sigreBin: 'white' },
  { id: generateId(), cn: '712079', name: 'Enoxaparina 40mg xeringa', activePrinciple: 'Enoxaparina', atcCode: 'B01AB05', category: 'RX', symbols: ['fred'], price: 6.90, iva: 4, stock: 30, expirationDate: futureDate(200), interactionsWith: ['M01AE01', 'N02BA01'], sigreBin: 'yellow' },
  // ── GASTROINTESTINAL (A03, A06, A07) ──
  { id: generateId(), cn: '712080', name: 'Domperidona 10mg comp.', activePrinciple: 'Domperidona', atcCode: 'A03FA03', category: 'RX', symbols: [], price: 3.10, iva: 4, stock: 90, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712081', name: 'Loperamida 2mg càpsules', activePrinciple: 'Loperamida', atcCode: 'A07DA03', category: 'EFP', symbols: [], price: 4.50, iva: 10, stock: 70, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712082', name: 'Lactulosa 10g/15ml sobres', activePrinciple: 'Lactulosa', atcCode: 'A06AD11', category: 'EFP', symbols: [], price: 5.20, iva: 10, stock: 85, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712083', name: 'Sals de rehidratació oral', activePrinciple: 'Electrolits', atcCode: 'A07CA', category: 'EFP', symbols: [], price: 6.80, iva: 10, stock: 60, expirationDate: futureDate(500), interactionsWith: [], sigreBin: 'white' },
  // ── VITAMINES I MINERALS (A11, A12, B03) ──
  { id: generateId(), cn: '712084', name: 'Àcid fòlic 5mg comp.', activePrinciple: 'Àcid fòlic', atcCode: 'B03BB01', category: 'RX', symbols: [], price: 1.50, iva: 4, stock: 150, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712085', name: 'Ferro oral 80mg comp.', activePrinciple: 'Sulfat ferrós', atcCode: 'B03AA07', category: 'RX', symbols: [], price: 3.80, iva: 4, stock: 100, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712086', name: 'Calci/Vitamina D comp.', activePrinciple: 'Calci + Colecalciferol', atcCode: 'A12AX', category: 'EFP', symbols: [], price: 7.50, iva: 10, stock: 80, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  // ── VACUNES ──
  { id: generateId(), cn: '712087', name: 'Vacuna grip inactivada', activePrinciple: 'Antígens grip', atcCode: 'J07BB02', category: 'RX', symbols: ['fred'], price: 6.50, iva: 4, stock: 100, expirationDate: futureDate(90), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712088', name: 'Metotrexat 2.5mg comp.', activePrinciple: 'Metotrexat', atcCode: 'L01BA01', category: 'RX', symbols: ['fotosensibilitat'], price: 4.20, iva: 4, stock: 25, expirationDate: futureDate(250), interactionsWith: ['M01AE01', 'N02BA01'], sigreBin: 'yellow' },
  // ── PRODUCTES PROPERS A CADUCAR (per a pràctiques) ──
  { id: generateId(), cn: '712089', name: 'Amoxicil·lina 250mg/5ml susp.', activePrinciple: 'Amoxicil·lina', atcCode: 'J01CA04', category: 'RX', symbols: ['fred'], price: 3.90, iva: 4, stock: 20, expirationDate: futureDate(10), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712090', name: 'Insulina ràpida 100UI/ml pluma', activePrinciple: 'Insulina lispro', atcCode: 'A10AB04', category: 'RX', symbols: ['fred'], price: 28.00, iva: 4, stock: 8, expirationDate: futureDate(12), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712091', name: 'Nitroglicerina 0.8mg sublingual', activePrinciple: 'Nitroglicerina', atcCode: 'C01DA02', category: 'RX', symbols: [], price: 3.20, iva: 4, stock: 15, expirationDate: futureDate(8), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712092', name: 'Eritromicina 500mg comp.', activePrinciple: 'Eritromicina', atcCode: 'J01FA01', category: 'RX', symbols: [], price: 5.60, iva: 4, stock: 12, expirationDate: futureDate(14), interactionsWith: ['B01AA07', 'C10AA01'], sigreBin: 'white' },
  { id: generateId(), cn: '712093', name: 'Hidroclorotiazida 25mg comp.', activePrinciple: 'Hidroclorotiazida', atcCode: 'C03AA03', category: 'RX', symbols: ['fotosensibilitat'], price: 1.60, iva: 4, stock: 18, expirationDate: futureDate(5), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712094', name: 'Col·liri antibiòtic combinat', activePrinciple: 'Neomicina + Polimixina', atcCode: 'S01AA30', category: 'RX', symbols: ['fred'], price: 5.80, iva: 4, stock: 10, expirationDate: futureDate(15), interactionsWith: [], sigreBin: 'yellow' },
  // ── GENÈRICS (EFG) ──
  { id: generateId(), cn: '712095', name: 'Omeprazol EFG 20mg càpsules', activePrinciple: 'Omeprazol', atcCode: 'A02BC01', category: 'EFG', symbols: [], price: 1.80, iva: 4, stock: 200, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712096', name: 'Atorvastatina EFG 20mg comp.', activePrinciple: 'Atorvastatina', atcCode: 'C10AA05', category: 'EFG', symbols: [], price: 2.50, iva: 4, stock: 150, expirationDate: futureDate(400), interactionsWith: ['J01FA10'], sigreBin: 'white' },
  { id: generateId(), cn: '712097', name: 'Amlodipina EFG 10mg comp.', activePrinciple: 'Amlodipina', atcCode: 'C08CA01', category: 'EFG', symbols: [], price: 1.90, iva: 4, stock: 130, expirationDate: futureDate(380), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712098', name: 'Losartan EFG 100mg comp.', activePrinciple: 'Losartan', atcCode: 'C09CA01', category: 'EFG', symbols: [], price: 2.80, iva: 4, stock: 110, expirationDate: futureDate(350), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712099', name: 'Ibuprofèn EFG 600mg comp.', activePrinciple: 'Ibuprofen', atcCode: 'M01AE01', category: 'EFG', symbols: [], price: 1.50, iva: 4, stock: 180, expirationDate: futureDate(300), interactionsWith: ['B01AA07'], sigreBin: 'white' },
  { id: generateId(), cn: '712100', name: 'Amoxicil·lina EFG 500mg càps.', activePrinciple: 'Amoxicil·lina', atcCode: 'J01CA04', category: 'EFG', symbols: [], price: 2.40, iva: 4, stock: 120, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  // ── ADICIONALS ──
  { id: generateId(), cn: '712101', name: 'Fluocinolona gotes òtiques', activePrinciple: 'Fluocinolona', atcCode: 'S02BA', category: 'RX', symbols: [], price: 7.20, iva: 4, stock: 30, expirationDate: futureDate(250), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712102', name: 'Latanoprost 50mcg/ml col·liri', activePrinciple: 'Latanoprost', atcCode: 'S01EE01', category: 'RX', symbols: ['fred'], price: 9.80, iva: 4, stock: 25, expirationDate: futureDate(180), interactionsWith: [], sigreBin: 'yellow' },
  { id: generateId(), cn: '712103', name: 'Ciclobenzaprina 10mg comp.', activePrinciple: 'Ciclobenzaprina', atcCode: 'M03BX08', category: 'RX', symbols: ['conduccio'], price: 4.50, iva: 4, stock: 55, expirationDate: futureDate(300), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712104', name: 'Al·lopurinol 300mg comp.', activePrinciple: 'Al·lopurinol', atcCode: 'M04AA01', category: 'RX', symbols: [], price: 2.90, iva: 4, stock: 80, expirationDate: futureDate(400), interactionsWith: [], sigreBin: 'white' },
  { id: generateId(), cn: '712105', name: 'Colchicina 1mg comp.', activePrinciple: 'Colchicina', atcCode: 'M04AC01', category: 'RX', symbols: [], price: 3.60, iva: 4, stock: 40, expirationDate: futureDate(350), interactionsWith: ['C10AA01'], sigreBin: 'white' },
];

// ═══════════════════════════════════════════════
// 30 PACIENTS
// ═══════════════════════════════════════════════
const patients: Patient[] = [
  { cip: 'BBBP10012345CA', dni: '12345678Z', fullName: 'Joan Pou Martí', birthDate: '1959-03-15', allergiesATC: ['J01CA04'], chronicConditions: ['hipertensió', 'diabetis tipus 2'], preferredLanguage: 'ca' },
  { cip: 'BBBP20023456CA', dni: '23456789A', fullName: 'Maria García López', birthDate: '1995-07-22', allergiesATC: [], chronicConditions: ['embaràs'], preferredLanguage: 'ca' },
  { cip: 'BBBP30034567EN', dni: 'X1234567L', fullName: 'John Smith', birthDate: '1988-11-03', allergiesATC: [], chronicConditions: [], preferredLanguage: 'en' },
  { cip: 'BBBP40045678CA', dni: '34567890B', fullName: 'Carles Martínez Soler', birthDate: '2000-01-05', allergiesATC: ['J01CR02'], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP50056789CA', dni: '45678901C', fullName: 'Anna Puig Serra', birthDate: '1975-05-18', allergiesATC: [], chronicConditions: ['asma', 'al·lèrgia primaveral'], preferredLanguage: 'ca' },
  { cip: 'BBBP60067890CA', dni: '56789012D', fullName: 'Pere Rovira Font', birthDate: '1962-09-30', allergiesATC: [], chronicConditions: ['MPOC', 'hipertensió'], preferredLanguage: 'ca' },
  { cip: 'BBBP70078901CA', dni: '67890123E', fullName: 'Marta Vidal Roca', birthDate: '1990-12-10', allergiesATC: ['N02BB02'], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP80089012CA', dni: '78901234F', fullName: 'Josep Ferrer Gil', birthDate: '1955-02-28', allergiesATC: [], chronicConditions: ['insuficiència cardíaca', 'fibril·lació auricular'], preferredLanguage: 'ca' },
  { cip: 'BBBP90090123CA', dni: '89012345G', fullName: 'Laia Camps Mas', birthDate: '2003-06-14', allergiesATC: [], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP10101234CA', dni: '90123456H', fullName: 'Francesc Bosch Duran', birthDate: '1948-04-20', allergiesATC: ['M01AE01'], chronicConditions: ['artrosi', 'diabetis tipus 2', 'hipertensió'], preferredLanguage: 'ca' },
  { cip: 'BBBP11112345ES', dni: '01234567J', fullName: 'Carmen Ruiz Navarro', birthDate: '1982-08-05', allergiesATC: [], chronicConditions: ['hipotiroïdisme'], preferredLanguage: 'es' },
  { cip: 'BBBP12123456CA', dni: '11223344K', fullName: 'Oriol Sala Prats', birthDate: '1997-10-12', allergiesATC: [], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP13134567CA', dni: '22334455L', fullName: 'Núria Costa Badia', birthDate: '1970-01-25', allergiesATC: ['R06AE07'], chronicConditions: ['depressió'], preferredLanguage: 'ca' },
  { cip: 'BBBP14145678CA', dni: '33445566M', fullName: 'Albert Pons Llobet', birthDate: '1985-03-08', allergiesATC: [], chronicConditions: ['epilèpsia'], preferredLanguage: 'ca' },
  { cip: 'BBBP15156789CA', dni: '44556677N', fullName: 'Rosa Domingo Grau', birthDate: '1952-07-19', allergiesATC: [], chronicConditions: ['osteoporosi', 'artrosi'], preferredLanguage: 'ca' },
  { cip: 'BBBP16167890CA', dni: '55667788P', fullName: 'Marc Esteve Solà', birthDate: '2001-11-30', allergiesATC: [], chronicConditions: ['al·lèrgia als àcars'], preferredLanguage: 'ca' },
  { cip: 'BBBP17178901CA', dni: '66778899Q', fullName: 'Gemma Riera Tort', birthDate: '1993-04-16', allergiesATC: [], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP18189012CA', dni: '77889900R', fullName: 'Xavier Molina Bach', birthDate: '1966-12-01', allergiesATC: [], chronicConditions: ['gota', 'hipertensió'], preferredLanguage: 'ca' },
  { cip: 'BBBP19190123ES', dni: '88990011S', fullName: 'Isabel Moreno Díaz', birthDate: '1978-06-23', allergiesATC: ['J01FA10'], chronicConditions: ['dislipèmia'], preferredLanguage: 'es' },
  { cip: 'BBBP20201234CA', dni: '99001122T', fullName: 'Pau Giralt Saura', birthDate: '2005-09-07', allergiesATC: [], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP21212345CA', dni: '10111213U', fullName: 'Montserrat Rius Coll', birthDate: '1960-02-14', allergiesATC: [], chronicConditions: ['diabetis tipus 2', 'retinopatia'], preferredLanguage: 'ca' },
  { cip: 'BBBP22223456CA', dni: '11121314V', fullName: 'Sergi Arnau Mir', birthDate: '1998-08-29', allergiesATC: [], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP23234567CA', dni: '12131415W', fullName: 'Elena Jordi Blanco', birthDate: '1983-05-11', allergiesATC: ['D07AC01'], chronicConditions: ['dermatitis atòpica'], preferredLanguage: 'ca' },
  { cip: 'BBBP24245678CA', dni: '13141516X', fullName: 'Andreu Casals Plana', birthDate: '1972-10-04', allergiesATC: [], chronicConditions: ['hiperplàsia benigna de pròstata'], preferredLanguage: 'ca' },
  { cip: 'BBBP25256789EN', dni: 'Y2345678M', fullName: 'Sarah Johnson', birthDate: '1991-03-17', allergiesATC: [], chronicConditions: [], preferredLanguage: 'en' },
  { cip: 'BBBP26267890CA', dni: '14151617Y', fullName: 'Jordi Mas Puigvert', birthDate: '1956-08-22', allergiesATC: [], chronicConditions: ['MPOC', 'cor pulmonale'], preferredLanguage: 'ca' },
  { cip: 'BBBP27278901CA', dni: '15161718Z', fullName: 'Mireia Font Carbonell', birthDate: '1989-01-09', allergiesATC: [], chronicConditions: ['migranya crònica'], preferredLanguage: 'ca' },
  { cip: 'BBBP28289012CA', dni: '16171819A', fullName: 'Ramon Brugal Torrent', birthDate: '1945-11-26', allergiesATC: ['N02BE01'], chronicConditions: ['insuficiència renal crònica', 'anèmia'], preferredLanguage: 'ca' },
  { cip: 'BBBP29290123CA', dni: '17181920B', fullName: 'Sílvia Pujol Valldeperes', birthDate: '2002-07-13', allergiesATC: [], chronicConditions: [], preferredLanguage: 'ca' },
  { cip: 'BBBP30301234ES', dni: '18192021C', fullName: 'Miguel Ángel Torres', birthDate: '1974-04-30', allergiesATC: [], chronicConditions: ['ansietat generalitzada'], preferredLanguage: 'es' },
];

// ═══════════════════════════════════════════════
// 50 E-PRESCRIPCIONS
// ═══════════════════════════════════════════════
const eprescriptions: EPrescription[] = [
  { id: generateId(), patientCip: 'BBBP10012345CA', drugCn: '712043', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: '1 comp. cada 12h amb els àpats' },
  { id: generateId(), patientCip: 'BBBP10012345CA', drugCn: '712022', prescribedDate: pastDate(10), validUntilDate: futureDate(20), status: 'PENDING', dosageInstructions: '1 comp. al matí en dejú' },
  { id: generateId(), patientCip: 'BBBP10012345CA', drugCn: '712046', prescribedDate: pastDate(15), validUntilDate: futureDate(15), status: 'PENDING', dosageInstructions: "1 càpsula al matí abans d'esmorzar" },
  { id: generateId(), patientCip: 'BBBP20023456CA', drugCn: '712084', prescribedDate: pastDate(3), validUntilDate: futureDate(27), status: 'PENDING', dosageInstructions: '1 comp. al dia' },
  { id: generateId(), patientCip: 'BBBP20023456CA', drugCn: '712085', prescribedDate: pastDate(3), validUntilDate: futureDate(27), status: 'PENDING', dosageInstructions: '1 comp. en dejú amb suc de taronja' },
  { id: generateId(), patientCip: 'BBBP30034567EN', drugCn: '712049', prescribedDate: pastDate(7), validUntilDate: futureDate(23), status: 'PENDING', dosageInstructions: '1 tablet daily at night' },
  { id: generateId(), patientCip: 'BBBP40045678CA', drugCn: '712015', prescribedDate: pastDate(2), validUntilDate: futureDate(8), status: 'PENDING', dosageInstructions: '1 comp. cada 8h durant 7 dies' },
  { id: generateId(), patientCip: 'BBBP50056789CA', drugCn: '712052', prescribedDate: pastDate(20), validUntilDate: futureDate(10), status: 'PENDING', dosageInstructions: '2 inhalacions cada 6-8h si dispnea' },
  { id: generateId(), patientCip: 'BBBP50056789CA', drugCn: '712053', prescribedDate: pastDate(20), validUntilDate: futureDate(10), status: 'PENDING', dosageInstructions: '2 inhalacions cada 12h' },
  { id: generateId(), patientCip: 'BBBP50056789CA', drugCn: '712055', prescribedDate: pastDate(20), validUntilDate: futureDate(10), status: 'PENDING', dosageInstructions: '1 comp. al vespre' },
  { id: generateId(), patientCip: 'BBBP60067890CA', drugCn: '712022', prescribedDate: pastDate(8), validUntilDate: futureDate(22), status: 'PENDING', dosageInstructions: '1 comp. al matí' },
  { id: generateId(), patientCip: 'BBBP60067890CA', drugCn: '712052', prescribedDate: pastDate(8), validUntilDate: futureDate(22), status: 'PENDING', dosageInstructions: '2 inhalacions a demanda' },
  { id: generateId(), patientCip: 'BBBP70078901CA', drugCn: '712001', prescribedDate: pastDate(1), validUntilDate: futureDate(9), status: 'PENDING', dosageInstructions: '1 comp. cada 8h si dolor' },
  { id: generateId(), patientCip: 'BBBP80089012CA', drugCn: '712020', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: 'Segons INR. Control setmanal.' },
  { id: generateId(), patientCip: 'BBBP80089012CA', drugCn: '712028', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: '1 comp. al matí' },
  { id: generateId(), patientCip: 'BBBP80089012CA', drugCn: '712027', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: '1 comp. al matí' },
  { id: generateId(), patientCip: 'BBBP90090123CA', drugCn: '712006', prescribedDate: pastDate(60), validUntilDate: pastDate(30), status: 'EXPIRED', dosageInstructions: '1 comp. cada 8h si dolor' },
  { id: generateId(), patientCip: 'BBBP10101234CA', drugCn: '712043', prescribedDate: pastDate(10), validUntilDate: futureDate(20), status: 'PENDING', dosageInstructions: '1 comp. cada 12h amb els àpats' },
  { id: generateId(), patientCip: 'BBBP10101234CA', drugCn: '712026', prescribedDate: pastDate(10), validUntilDate: futureDate(20), status: 'PENDING', dosageInstructions: '1 comp. al matí' },
  { id: generateId(), patientCip: 'BBBP10101234CA', drugCn: '712001', prescribedDate: pastDate(10), validUntilDate: futureDate(20), status: 'PENDING', dosageInstructions: '1 comp. cada 8h si dolor' },
  { id: generateId(), patientCip: 'BBBP11112345ES', drugCn: '712062', prescribedDate: pastDate(12), validUntilDate: futureDate(18), status: 'PENDING', dosageInstructions: "1 comp. en dejú, 30 min abans d'esmorzar" },
  { id: generateId(), patientCip: 'BBBP12123456CA', drugCn: '712014', prescribedDate: pastDate(90), validUntilDate: pastDate(60), status: 'EXPIRED', dosageInstructions: '1 càpsula cada 8h durant 7 dies' },
  { id: generateId(), patientCip: 'BBBP13134567CA', drugCn: '712039', prescribedDate: pastDate(6), validUntilDate: futureDate(24), status: 'PENDING', dosageInstructions: '1 comp. al matí amb esmorzar' },
  { id: generateId(), patientCip: 'BBBP14145678CA', drugCn: '712065', prescribedDate: pastDate(15), validUntilDate: futureDate(15), status: 'PENDING', dosageInstructions: '500mg cada 12h. No suspendre bruscament.' },
  { id: generateId(), patientCip: 'BBBP15156789CA', drugCn: '712086', prescribedDate: pastDate(4), validUntilDate: futureDate(26), status: 'PENDING', dosageInstructions: '1 comp. al dia amb el dinar' },
  { id: generateId(), patientCip: 'BBBP15156789CA', drugCn: '712001', prescribedDate: pastDate(4), validUntilDate: futureDate(26), status: 'PENDING', dosageInstructions: '1 comp. cada 8h si dolor articular' },
  { id: generateId(), patientCip: 'BBBP16167890CA', drugCn: '712050', prescribedDate: pastDate(2), validUntilDate: futureDate(28), status: 'PENDING', dosageInstructions: '1 comp. al dia' },
  { id: generateId(), patientCip: 'BBBP17178901CA', drugCn: '712057', prescribedDate: pastDate(1), validUntilDate: futureDate(14), status: 'PENDING', dosageInstructions: 'Aplicar 2 vegades al dia durant 2 setmanes' },
  { id: generateId(), patientCip: 'BBBP18189012CA', drugCn: '712105', prescribedDate: pastDate(3), validUntilDate: futureDate(12), status: 'PENDING', dosageInstructions: '1 comp. cada 8h durant la crisi. Després 1/dia.' },
  { id: generateId(), patientCip: 'BBBP18189012CA', drugCn: '712026', prescribedDate: pastDate(3), validUntilDate: futureDate(27), status: 'PENDING', dosageInstructions: '1 comp. al matí' },
  { id: generateId(), patientCip: 'BBBP19190123ES', drugCn: '712024', prescribedDate: pastDate(7), validUntilDate: futureDate(23), status: 'PENDING', dosageInstructions: '1 comp. al vespre' },
  { id: generateId(), patientCip: 'BBBP20201234CA', drugCn: '712054', prescribedDate: pastDate(45), validUntilDate: pastDate(15), status: 'EXPIRED', dosageInstructions: '1 sobre cada 8h dissolt en aigua' },
  { id: generateId(), patientCip: 'BBBP21212345CA', drugCn: '712043', prescribedDate: pastDate(10), validUntilDate: futureDate(20), status: 'PENDING', dosageInstructions: '1 comp. cada 12h amb els àpats' },
  { id: generateId(), patientCip: 'BBBP21212345CA', drugCn: '712044', prescribedDate: pastDate(10), validUntilDate: futureDate(20), status: 'PENDING', dosageInstructions: '20 UI al vespre via subcutània' },
  { id: generateId(), patientCip: 'BBBP22223456CA', drugCn: '712009', prescribedDate: pastDate(1), validUntilDate: futureDate(9), status: 'PENDING', dosageInstructions: '1 comp. cada 8h durant 3 dies' },
  { id: generateId(), patientCip: 'BBBP23234567CA', drugCn: '712069', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: 'Aplicar 2 vegades al dia' },
  { id: generateId(), patientCip: 'BBBP24245678CA', drugCn: '712076', prescribedDate: pastDate(8), validUntilDate: futureDate(22), status: 'PENDING', dosageInstructions: '1 càpsula al matí' },
  { id: generateId(), patientCip: 'BBBP25256789EN', drugCn: '712006', prescribedDate: pastDate(2), validUntilDate: futureDate(8), status: 'PENDING', dosageInstructions: '1 tablet every 8 hours with food for 5 days' },
  { id: generateId(), patientCip: 'BBBP26267890CA', drugCn: '712053', prescribedDate: pastDate(12), validUntilDate: futureDate(18), status: 'PENDING', dosageInstructions: '2 inhalacions cada 12h' },
  { id: generateId(), patientCip: 'BBBP26267890CA', drugCn: '712052', prescribedDate: pastDate(12), validUntilDate: futureDate(18), status: 'PENDING', dosageInstructions: '2 inhalacions a demanda' },
  { id: generateId(), patientCip: 'BBBP27278901CA', drugCn: '712037', prescribedDate: pastDate(3), validUntilDate: futureDate(7), status: 'PENDING', dosageInstructions: '1 càpsula cada 8h si dolor intens' },
  { id: generateId(), patientCip: 'BBBP28289012CA', drugCn: '712085', prescribedDate: pastDate(8), validUntilDate: futureDate(22), status: 'PENDING', dosageInstructions: '1 comp. en dejú' },
  { id: generateId(), patientCip: 'BBBP28289012CA', drugCn: '712009', prescribedDate: pastDate(70), validUntilDate: pastDate(40), status: 'EXPIRED', dosageInstructions: '1 comp. cada 8h si dolor' },
  { id: generateId(), patientCip: 'BBBP29290123CA', drugCn: '712050', prescribedDate: pastDate(2), validUntilDate: futureDate(28), status: 'PENDING', dosageInstructions: '1 comp. al dia en temporada pol·línica' },
  { id: generateId(), patientCip: 'BBBP30301234ES', drugCn: '712032', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: '1 comp. cada 12h. No conduir.' },
  { id: generateId(), patientCip: 'BBBP30301234ES', drugCn: '712040', prescribedDate: pastDate(5), validUntilDate: futureDate(25), status: 'PENDING', dosageInstructions: '1 comp. al matí' },
  { id: generateId(), patientCip: 'BBBP40045678CA', drugCn: '712001', prescribedDate: pastDate(1), validUntilDate: futureDate(9), status: 'PENDING', dosageInstructions: '1 comp. cada 8h si dolor o febre' },
  { id: generateId(), patientCip: 'BBBP50056789CA', drugCn: '712050', prescribedDate: pastDate(30), validUntilDate: pastDate(1), status: 'EXPIRED', dosageInstructions: '1 comp. al dia' },
  { id: generateId(), patientCip: 'BBBP70078901CA', drugCn: '712057', prescribedDate: pastDate(3), validUntilDate: futureDate(11), status: 'PENDING', dosageInstructions: 'Aplicar a la zona afectada 2 vegades/dia' },
  { id: generateId(), patientCip: 'BBBP80089012CA', drugCn: '712023', prescribedDate: pastDate(15), validUntilDate: futureDate(15), status: 'DISPENSED', dosageInstructions: '1 comp. al matí' },
];

// Exportats per als tests d'integritat de dades (no s'utilitzen en temps d'execució)
export const SEED_DRUGS = drugs;
export const SEED_PATIENTS = patients;
export const SEED_PRESCRIPTIONS = eprescriptions;

export async function seedDatabase(): Promise<void> {
  const count = await db.drugs.count();
  if (count > 0) return;

  await db.transaction('rw', db.drugs, db.patients, db.eprescriptions, async () => {
    await db.drugs.bulkAdd(drugs);
    await db.patients.bulkAdd(patients);
    await db.eprescriptions.bulkAdd(eprescriptions);
  });

  console.info(
    `✅ FARMA-SIM: Dades seed carregades (${drugs.length} fàrmacs, ${patients.length} pacients, ${eprescriptions.length} receptes)`
  );
}

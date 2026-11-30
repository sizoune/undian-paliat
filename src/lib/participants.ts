export interface Participant {
	kupon: string;
	nama: string;
	instansi: string;
	wilayah: string;
}

// NFKC turns styled Unicode letters (e.g. "𝙼𝚊𝚞𝚕𝚒𝚍𝚊") into plain text.
const text = (cell: unknown) =>
	String(cell ?? "")
		.normalize("NFKC")
		.trim();

/**
 * Turns spreadsheet rows (from read-excel-file) into participants.
 * The header row is the first row with both a "kupon" and a "nama" column,
 * so title/notes rows above it are skipped. Participant N gets draw number N.
 */
export function parseParticipantRows(rows: unknown[][]): Participant[] {
	const isHeader = (row: unknown[]) =>
		row.some((c) => /kupon/i.test(text(c))) &&
		row.some((c) => /nama/i.test(text(c)));
	const headerIndex = rows.findIndex(isHeader);
	if (headerIndex === -1) {
		throw new Error(
			'Baris judul kolom "Nomor Kupon" dan "Nama" tidak ditemukan',
		);
	}

	const header = rows[headerIndex].map((c) => text(c).toLowerCase());
	const [kupon, nama, instansi, wilayah] = [
		"kupon",
		"nama",
		"instansi",
		"wilayah",
	].map((word) => header.findIndex((h) => h.includes(word)));

	const participants = rows
		.slice(headerIndex + 1)
		.map((row) => ({
			kupon: text(row[kupon]),
			nama: text(row[nama]),
			instansi: text(row[instansi]),
			wilayah: text(row[wilayah]),
		}))
		.filter((p) => p.kupon);

	if (participants.length === 0) {
		throw new Error("Tidak ada data peserta di bawah baris judul kolom");
	}

	// A duplicated coupon would give its owner double odds.
	const seen = new Set<string>();
	for (const p of participants) {
		const key = p.kupon.toUpperCase();
		if (seen.has(key)) throw new Error(`Nomor kupon ganda: ${p.kupon}`);
		seen.add(key);
	}

	return participants;
}

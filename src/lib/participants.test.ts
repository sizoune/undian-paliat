import { expect, test } from "bun:test";
import { parseParticipantRows } from "./participants";

const header = [
	"Nomor Urut",
	"Nomor Kupon",
	"Nama Lengkap",
	"Asal Instansi",
	"Wilayah Keanggotaan",
];

test("skips title rows, maps columns, normalizes text", () => {
	const rows = [
		["REKAP DATA PESERTA KUPON DOORPRIZE"],
		["Jumlah peserta: 2"],
		[],
		header,
		[
			1,
			"PGRI26-A9907AE3",
			" Imam Nashokha ",
			"SMPN 4 Tanjung",
			"PC Murung Pudak",
		],
		[2, "PGRI26-EF7E1F3E", "𝙼𝚊𝚞𝚕𝚒𝚍𝚊", null, "PC Tanjung"],
		[null, null, null, null, null],
	];
	expect(parseParticipantRows(rows)).toEqual([
		{
			kupon: "PGRI26-A9907AE3",
			nama: "Imam Nashokha",
			instansi: "SMPN 4 Tanjung",
			wilayah: "PC Murung Pudak",
		},
		{
			kupon: "PGRI26-EF7E1F3E",
			nama: "Maulida",
			instansi: "",
			wilayah: "PC Tanjung",
		},
	]);
});

test("rejects missing header, empty data and duplicate coupons", () => {
	expect(() => parseParticipantRows([["a", "b"]])).toThrow("tidak ditemukan");
	expect(() => parseParticipantRows([header])).toThrow("Tidak ada data");
	expect(() =>
		parseParticipantRows([header, [1, "X1", "A"], [2, "x1", "B"]]),
	).toThrow("ganda");
});

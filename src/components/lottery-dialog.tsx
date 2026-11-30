import { useState } from "react";
import { readSheet } from "read-excel-file/browser";
import { type Participant, parseParticipantRows } from "../lib/participants";

interface LotteryDialogProps {
	initialParticipants: Participant[];
	onStart: (
		start: number,
		end: number,
		total: number,
		exceptions: number[],
		participants: Participant[],
	) => void;
}

export function LotteryDialog({
	initialParticipants,
	onStart,
}: LotteryDialogProps) {
	const [startNumber, setStartNumber] = useState("1");
	const [endNumber, setEndNumber] = useState("100");
	const [totalDraws, setTotalDraws] = useState("5");
	const [exceptions, setExceptions] = useState("");
	const [error, setError] = useState("");
	const [participants, setParticipants] = useState(initialParticipants);
	const [isLoadingFile, setIsLoadingFile] = useState(false);

	const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = ""; // allow picking the same file again
		if (!file) return;

		setError("");
		setIsLoadingFile(true);
		try {
			setParticipants(parseParticipantRows(await readSheet(file)));
		} catch (err) {
			setParticipants([]);
			setError(
				`Gagal membaca file peserta: ${err instanceof Error ? err.message : String(err)}`,
			);
		} finally {
			setIsLoadingFile(false);
		}
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		// With participant data, draw numbers are row positions 1..N.
		const hasParticipants = participants.length > 0;
		const start = hasParticipants ? 1 : parseInt(startNumber, 10);
		const end = hasParticipants ? participants.length : parseInt(endNumber, 10);
		const total = parseInt(totalDraws, 10);

		if (Number.isNaN(start) || Number.isNaN(end) || Number.isNaN(total)) {
			setError("Mohon masukkan angka yang valid");
			return;
		}

		if (start >= end) {
			setError("Nomor akhir harus lebih besar dari nomor awal");
			return;
		}

		if (total <= 0) {
			setError("Total undian harus lebih dari 0");
			return;
		}

		// Parse exceptions: a number, or a coupon code when participants are loaded
		const kuponToNumber = new Map(
			participants.map((p, i) => [p.kupon.toUpperCase(), i + 1]),
		);
		const exceptionSet = new Set<number>();
		const parts = exceptions
			.split(",")
			.map((part) => part.trim())
			.filter(Boolean);
		for (const part of parts) {
			const num = /^\d+$/.test(part)
				? parseInt(part, 10)
				: kuponToNumber.get(part.toUpperCase());
			if (num === undefined) {
				setError(`Nomor/kupon pengecualian tidak valid: "${part}"`);
				return;
			}
			if (num < start || num > end) {
				setError(`Nomor pengecualian ${num} di luar range ${start}-${end}`);
				return;
			}
			exceptionSet.add(num);
		}
		const exceptionNumbers = [...exceptionSet];

		// Calculate available numbers after exceptions
		const availableCount = end - start + 1 - exceptionNumbers.length;

		if (total > availableCount) {
			setError(
				`Total undian (${total}) tidak boleh melebihi jumlah nomor yang tersedia (${availableCount})`,
			);
			return;
		}

		onStart(start, end, total, exceptionNumbers, participants);
	};

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
			<div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-300 border-4 border-yellow-600">
				<div className="flex items-center justify-center gap-4 mb-6">
					<img src="/pgri.png" alt="PGRI" className="h-20" />
					<img src="/tabalongsmart.png" alt="Tabalong Smart" className="h-20" />
				</div>

				<h2 className="text-center text-black mb-2">Selamat Datang</h2>
				<p className="text-center text-gray-700 mb-6">
					Masukkan pengaturan undian Anda
				</p>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="space-y-4">
						<div>
							<label
								htmlFor="participants-file"
								className="block text-black mb-2"
							>
								Data Peserta Excel (opsional)
							</label>
							<input
								id="participants-file"
								type="file"
								accept=".xlsx"
								onChange={handleFile}
								disabled={isLoadingFile}
								className="w-full px-4 py-3 border-2 border-yellow-600 rounded-lg bg-white"
							/>
							<p className="text-gray-700 mt-1" style={{ fontSize: "0.75rem" }}>
								{isLoadingFile
									? "Membaca file..."
									: participants.length > 0
										? `${participants.length.toLocaleString("id-ID")} peserta dimuat. Nomor kupon diundi dari data ini.`
										: "Kolom wajib: Nomor Kupon dan Nama. Tanpa file, undian memakai rentang nomor."}
							</p>
							{participants.length > 0 && (
								<button
									type="button"
									onClick={() => setParticipants([])}
									className="text-red-700 mt-1"
									style={{ fontSize: "0.75rem", textDecoration: "underline" }}
								>
									Hapus data peserta
								</button>
							)}
						</div>

						{participants.length === 0 && (
							<div className="flex gap-4">
								<div className="flex-1">
									<label
										htmlFor="start-number"
										className="block text-black mb-2"
									>
										Nomor Awal Kupon
									</label>
									<input
										id="start-number"
										type="number"
										value={startNumber}
										onChange={(e) => setStartNumber(e.target.value)}
										className="w-full px-4 py-3 border-2 border-yellow-600 rounded-lg focus:border-yellow-700 focus:outline-none transition-colors bg-white"
										placeholder="1"
									/>
								</div>

								<div className="flex-1">
									<label htmlFor="end-number" className="block text-black mb-2">
										Nomor Akhir Kupon
									</label>
									<input
										id="end-number"
										type="number"
										value={endNumber}
										onChange={(e) => setEndNumber(e.target.value)}
										className="w-full px-4 py-3 border-2 border-yellow-600 rounded-lg focus:border-yellow-700 focus:outline-none transition-colors bg-white"
										placeholder="100"
									/>
								</div>
							</div>
						)}

						<div>
							<label htmlFor="total-draws" className="block text-black mb-2">
								Total Undian yang Diambil
							</label>
							<input
								id="total-draws"
								type="number"
								value={totalDraws}
								onChange={(e) => setTotalDraws(e.target.value)}
								className="w-full px-4 py-3 border-2 border-yellow-600 rounded-lg focus:border-yellow-700 focus:outline-none transition-colors bg-white"
								placeholder="5"
							/>
						</div>

						<div>
							<label htmlFor="exceptions" className="block text-black mb-2">
								Nomor Pengecualian (Yang sudah Kena, Agar Tidak Kena Lagi)
								(opsional)
							</label>
							<input
								id="exceptions"
								type="text"
								value={exceptions}
								onChange={(e) => setExceptions(e.target.value)}
								className="w-full px-4 py-3 border-2 border-yellow-600 rounded-lg focus:border-yellow-700 focus:outline-none transition-colors bg-white"
								placeholder={
									participants.length > 0
										? "Contoh: PGRI26-A9907AE3, 15"
										: "Contoh: 5, 10, 15"
								}
							/>
							<p className="text-xs text-gray-600 mt-1">
								Pisahkan dengan koma (,)
								{participants.length > 0 &&
									". Bisa nomor urut atau nomor kupon."}
							</p>
						</div>
					</div>

					{error && (
						<div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg">
							{error}
						</div>
					)}

					<button
						type="submit"
						disabled={isLoadingFile}
						className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-black py-4 rounded-lg hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg hover:shadow-xl border-2 border-black"
					>
						Mulai
					</button>
				</form>
			</div>
		</div>
	);
}

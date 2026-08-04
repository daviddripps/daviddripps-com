import { useEffect, useState } from "react";
import { API_BASE, apiFetch, parseApiResponse } from "@emdash-cms/admin";

interface Submission {
	id: string;
	name: string;
	email: string;
	company?: string;
	website?: string;
	role?: string;
	problem: string;
	focus: string;
	companySize?: string;
	timeline?: string;
	createdAt: string;
}

interface ListResponse {
	items: Submission[];
	cursor?: string;
	hasMore: boolean;
}

function SubmissionsPage() {
	const [items, setItems] = useState<Submission[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		// The installed @emdash-cms/admin (0.30.0) has no `usePluginAPI` hook --
		// use its lower-level `apiFetch` (adds the X-EmDash-Request CSRF header
		// and forwards the session cookie) plus `parseApiResponse` (unwraps the
		// `{ success, data }` envelope and throws on error responses).
		apiFetch(`${API_BASE}/plugins/contact-form/list?limit=100`)
			.then((res) => parseApiResponse<ListResponse>(res))
			.then((data) => setItems(data.items))
			.catch(() => setItems([]))
			.finally(() => setLoading(false));
	}, []);

	if (loading) return <p>Loading…</p>;
	if (items.length === 0) return <p>No submissions yet.</p>;

	return (
		<div>
			<h1>Form Submissions</h1>
			<table style={{ width: "100%", borderCollapse: "collapse" }}>
				<thead>
					<tr>
						{["When", "Name", "Email", "Company", "Focus", "Problem", "Timeline"].map((h) => (
							<th key={h} style={{ textAlign: "left", padding: "8px", borderBottom: "1px solid #ccc" }}>
								{h}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{items.map((s) => (
						<tr key={s.id}>
							<td style={{ padding: "8px", whiteSpace: "nowrap", verticalAlign: "top" }}>
								{new Date(s.createdAt).toLocaleString()}
							</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>{s.name}</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>
								<a href={`mailto:${s.email}`}>{s.email}</a>
							</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>
								{s.company}
								{s.website ? (
									<>
										<br />
										<a href={s.website} target="_blank" rel="noopener noreferrer">
											{s.website}
										</a>
									</>
								) : null}
							</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>{s.focus}</td>
							<td style={{ padding: "8px", verticalAlign: "top", maxWidth: 360 }}>{s.problem}</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>{s.timeline}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export const pages = {
	"/submissions": SubmissionsPage,
};

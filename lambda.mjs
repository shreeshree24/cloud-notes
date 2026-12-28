// AWS Lambda (simulated). db = DynamoDB stand-in, policy = IAM, log = CloudWatch
export const policy = { allow: ["db:Read", "db:Write", "db:Delete"] };

export async function handler(event, db, log = console.log, role = policy) {
  const { httpMethod: method, body } = event;
  const reply = (statusCode, data) => {
    log(`${new Date().toISOString()} ${method} -> ${statusCode}`);
    return { statusCode, body: JSON.stringify(data) };
  };
  const need = { GET: "db:Read", POST: "db:Write", DELETE: "db:Delete" }[method];
  if (!need) return reply(405, { error: "Method not allowed" });
  if (!role.allow.includes(need)) return reply(403, { error: "Access denied" });

  const notes = await db.load();
  if (method === "GET") return reply(200, notes);
  if (method === "POST") {
    let text;
    try { text = String(JSON.parse(body).text || "").trim(); } catch { text = ""; }
    if (!text || text.length > 200) return reply(400, { error: "Enter 1-200 characters" });
    const note = { id: Date.now().toString(), text };
    await db.save([...notes, note]);
    return reply(201, note);
  }
  const id = event.queryStringParameters?.id;
  await db.save(notes.filter((n) => n.id !== id));
  return reply(200, { deleted: id });
}

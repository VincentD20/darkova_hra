import { frames } from "./harbor";
export function Ticket({ task, send }) {
  if (!task?.bonus) return null;
  return task.bonus === "used" ? (
    <small> · Lístek použit (+15 s)</small>
  ) : (
    <button className="outline tear" onClick={() => send("punch")}>
      Použít lístek · +15 s
    </button>
  );
}
export function Keepsakes({ bag }) {
  return (
    <>
      {bag.ticket && (
        <div className="stub">
          <b>METROPOLIS　✦　VSTUPENKA</b>
          <span>
            {bag.punched
              ? "Procvaknuto · scéna " + bag.punched
              : "Jednou přidá 15 sekund při práci na terminálu od 5. scény."}
          </span>
        </div>
      )}
      {bag.parcel != null && (
        <p>
          <strong>Vysílačka · {frames[bag.parcel].place}</strong>
          <br />
          {bag.delivered != null
            ? "Doručeno"
            : bag.expired
              ? "Spojení přerušeno"
              : "Doruč do konce 3. scény."}
        </p>
      )}
    </>
  );
}

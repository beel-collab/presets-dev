import { Badge } from "@/components/presets/badge";
import { Detail, DetailsList } from "@/components/presets/details-list";
import { ExpandableText } from "@/components/presets/expandable-text";

export default function DetailsListColumns() {
  return (
    <DetailsList columns={3} className="max-w-3xl">
      <Detail label="Deployment" copy="DP-20418">
        DP-20418
      </Detail>
      <Detail label="Status">
        <Badge variant="blue" sign="clock">
          Building
        </Badge>
      </Detail>
      <Detail label="Branch">agents/night-runs</Detail>
      <Detail label="Started">Dec 18, 2026, 9:24 AM</Detail>
      <Detail label="Commit" copy="3f9a1c7e5b20d84f6a1e92c07bd35e48f10a6c2d">
        3f9a1c7e5b20
      </Detail>
      <Detail label="Known errors" empty="None" />
      <Detail label="Message from Sam" wide>
        <ExpandableText lines={2} about="the message">
          Agents can now work for a whole night. Before, a run stopped after 60 minutes and the work was lost. Now it saves its place every five minutes and goes on from there. If a server restarts, nobody has to
          start again. The database gets one new table, so the first build takes a little longer than usual. Owen and Paige read the change. Please watch the memory of the servers for the first hour after it goes live.
        </ExpandableText>
      </Detail>
    </DetailsList>
  );
}

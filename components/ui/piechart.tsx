"use client"

import { ResponsivePie } from "@nivo/pie"

const colors = ["#2665ce", "#64b63d", "#f5b42c", "#e56a46", "#9268ce"]

export default function PieChart({ data }: { data: { id: string; value: number }[] }) {
  return (
    <div className="xp-pie">
      <div aria-hidden="true">
        <ResponsivePie
          data={data}
          colors={colors}
          margin={{ top: 6, right: 6, bottom: 6, left: 6 }}
          activeOuterRadiusOffset={5}
          borderWidth={1}
          borderColor={{ from: "color", modifiers: [["darker", 0.5]] }}
          enableArcLinkLabels={false}
          enableArcLabels={false}
          valueFormat={value => value + "%"}
          theme={{ tooltip: { container: { background: "#ffffe1", color: "#111", border: "1px solid black", borderRadius: 0 } } }}
        />
      </div>
      <dl aria-label="Top programming languages">
        {data.map((lang, index) => (
          <div key={lang.id}>
            <dt><i style={{ backgroundColor: colors[index] }} />{lang.id}</dt>
            <dd>{lang.value}%</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

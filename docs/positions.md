# Camera position comparison

Compared against the [public reference list](https://github.com/Darelife/campusMap/blob/056f694bd16b16fedccba12998d5d92e42ff0a0b/frontend/app/data/nodes.ts). Offsets are horizontal metres from the listed GPS coordinates to each arrival. Open describes a 0.5 m clearance test on the interpreted floor. The last column counts outgoing tour links checked using the movement and stair code. Each path also undergoes a separate intersection test against the render geometry at chest and eye height. A row with no links can still be reached by free roaming.

| Reference ID | Simulator stop | Floor | Offset (m) | Open | Links walked |
|---|---|---|---:|---|---:|
| A11 | B-Dome · A Side | ground | 0.0 | yes | 2/2 |
| A12 | B-Dome | ground | 0.0 | yes | 3/3 |
| A13 | Library entrance | ground | 0.0 | yes | 3/3 |
| A14 | D Spine entrance | ground | 0.5 | yes | 2/2 |
| A15 | Library · B-Dome junction | ground | 0.2 | yes | 3/3 |
| A16 | Computer Centre junction | ground | 0.1 | yes | 2/2 |
| A17 | D Spine | ground | 0.1 | yes | 2/2 |
| A18 | Phoenix junction | ground | 0.2 | yes | 2/2 |
| A19 | Snake Path | ground | 0.4 | yes | 2/2 |
| A20 | CS junction | ground | 0.6 | yes | 4/4 |
| A21 | D hostel junction | ground | 0.0 | yes | 3/3 |
| A22 | Imaginarium | ground | 0.6 | yes | 2/2 |
| A23 | D151 | ground | 0.5 | yes | 3/3 |
| A24 | D153 | ground | 0.2 | yes | 4/4 |
| A25 | CS conference room | ground | 0.0 | yes | 2/2 |
| A27 | CS chambers entrance | ground | 0.3 | yes | 2/2 |
| A28 | NAB lawns entrance | ground | 0.1 | yes | 4/4 |
| A29 | CS lift lobby | ground | 0.4 | yes | 1/1 |
| A30 | CS upper landing | cs | 0.0 | yes | 4/4 |
| A31 | CS upper lift lobby | cs | 0.0 | yes | 3/3 |
| A32 | CS faculty chambers | cs | 0.0 | yes | 1/1 |
| A33 | CS stairs | ground | 1.3 | no | 2/2 |
| A34 | CS outer gallery | cs | 0.0 | yes | 2/2 |
| A35 | CS inner gallery | cs | 0.0 | yes | 2/2 |
| A36 | CS chambers · D Spine end | cs | 0.0 | yes | 2/2 |
| A37 | DASH corridor | cs | 0.0 | yes | 2/2 |
| A38 | DASH Lab | cs | 0.0 | yes | 2/2 |
| A40 | New Academic Block | ground | 0.0 | yes | 3/3 |
| A41 | NAB courtyard | ground | 0.0 | yes | 1/1 |
| PhyStart | Physics stairs | ground | 0.4 | yes | 3/3 |
| PhyTop1 | Physics department | physics | 0.0 | yes | 2/2 |
| PhyTop2 | Physics lift lobby | physics | 0.0 | yes | 1/1 |
| Entrance | Main Gate | ground | 0.3 | yes | 1/1 |
| CrossRoads | Cross Roads | ground | 0.3 | yes | 2/2 |
| AH9 | AH-9 | ground | 0.0 | yes | 1/1 |
| AH6 | AH-6 | ground | 0.5 | yes | 3/3 |
| AH4_5 | AH-4 / AH-5 junction | ground | 0.4 | yes | 3/3 |
| AH8_3 | AH-8 / AH-3 lane | ground | 0.5 | yes | 2/2 |
| AH7_2 | Colours Laundry | ground | 0.3 | yes | 3/3 |
| AH1_corner | AH-1 corner | ground | 0.5 | yes | 3/3 |
| AC_split_barriers | A / C split | ground | 0.6 | yes | 2/2 |
| A_split | A Side turn | ground | 0.6 | yes | 3/3 |
| AH6 Roadside | AH-6 roadside | ground | 0.3 | yes | 2/2 |
| AH4-5 Roadside Entry | AH-4 / AH-5 road entrance | ground | 0.4 | yes | 3/3 |
| AH5-3 Mid Roadside | AH-5 / AH-3 roadside | ground | 0.4 | yes | 2/2 |
| AH3 / A Mess Roadside Entry | AH-3 / A-Mess turn | ground | 0.2 | yes | 2/2 |
| AH2 / A Mess Roadside Entry | AH-2 / A-Mess turn | ground | 0.3 | yes | 3/3 |
| AH1 Corner Central Lawn | AH-1 · Central Lawns | ground | 0.4 | yes | 4/4 |
| BITS Pilani Leaf Writing | BITS Goa lawn lettering | ground | 0.5 | yes | 2/2 |
| Library CH2 Intersection | Library / CH-2 junction | ground | 0.6 | yes | 4/4 |
| DH1 Corner | DH-1 corner | ground | 0.1 | yes | 3/3 |
| DH1 | DH-1 | ground | 0.2 | yes | 2/2 |
| DH2 | DH-2 | ground | 0.3 | yes | 2/2 |
| D Mess | D-Mess | ground | 0.3 | yes | 2/2 |
| DH3 | DH-3 | ground | 0.5 | yes | 2/2 |
| DH4 | DH-4 | ground | 0.3 | yes | 2/2 |
| D Hostel Outdoor | D hostel lane | ground | 1.0 | no | 2/2 |
| D Spine Lovers Lane Entrance | Lovers Lane · D Spine | ground | 0.2 | yes | 3/3 |
| LT12 | LT1 / LT2 road entrance | ground | 0.1 | yes | 2/2 |
| LT Ground | LT Ground | ground | 0.3 | yes | 2/2 |
| LT34 | LT3 / LT4 road entrance | ground | 0.4 | yes | 2/2 |
| Mechanical Entrance | Mechanical entrance | ground | 0.5 | yes | 2/2 |
| Workshop Side | Workshop road | ground | 0.5 | yes | 2/2 |
| Workshop Lawns | Workshop lawns | ground | 0.5 | yes | 2/2 |
| Workshop Corner | Workshop corner | ground | 0.5 | yes | 3/3 |
| AH1 Corner Road | AH-1 road corner | ground | 0.5 | yes | 2/2 |
| AH1 | AH-1 | ground | 0.5 | yes | 3/3 |
| AH7 Lovers Lane | Lovers Lane · AH-7 | ground | 0.5 | yes | 3/3 |
| AH7-8 Lovers Lane | Lovers Lane · AH-7 / AH-8 | ground | 0.1 | yes | 3/3 |
| AH8 Lovers Lane | Lovers Lane · AH-8 | ground | 0.6 | yes | 1/1 |
| Football Ground | Sports grounds | ground | 0.4 | yes | 2/2 |
| shetty complex | Shetty Complex | ground | 0.3 | yes | 2/2 |
| medc sac | Medical Centre · SAC | ground | 0.3 | yes | 1/1 |
| ic | Institute Cafeteria | ground | 0.6 | yes | 2/2 |
| lt12 | LT1 / LT2 corridor | ground | 0.6 | yes | 0/0 |
| lt34 to mech | LT3 / LT4 · Mechanical link | ground | 0.4 | yes | 0/0 |
| near bio lab | Biology lab court | ground | 0.7 | yes | 0/0 |
| c classrooms 30x | C-30x classrooms | classrooms | 0.4 | yes | 0/0 |
| pragati bdome | Pragati | ground | 0.3 | yes | 2/2 |
| audi front | Auditorium entrance | ground | 0.4 | yes | 1/1 |
| lt34 | LT3 / LT4 corridor | ground | 0.4 | yes | 0/0 |
| mech dep 1 | Mechanical Engineering | ground | 0.4 | yes | 0/0 |
| pu ins | PU / Ice & Spice link | ground | 0.5 | yes | 2/2 |
| workshop | Central Workshop | ground | 0.4 | yes | 0/0 |
| pu | Placement Unit | ground | 0.5 | yes | 2/2 |
| bdome center | B-Dome atrium | ground | 0.4 | yes | 4/4 |
| biodeptBdome | Biology department | ground | 0.4 | yes | 2/2 |
| chemdeptBdome | Chemistry department | ground | 0.2 | yes | 2/2 |
| mathdeptBdome | Mathematics department | ground | 0.3 | yes | 1/1 |
| ch1 | CH-1 | ground | 0.3 | yes | 1/1 |
| Fk | Food King | ground | 0.4 | yes | 3/3 |
| libToC | Library · C Side gate | ground | 1.0 | yes | 3/3 |
| ch2 | CH-2 | ground | 0.0 | yes | 2/2 |
| CH3 Road | CH-3 road | ground | 0.3 | yes | 3/3 |
| CH3 | CH-3 | ground | 0.5 | yes | 1/1 |
| C side laundry road | C Side laundry road | ground | 0.5 | yes | 3/3 |
| C side laundry | C Side Laundry | ground | 0.3 | yes | 2/2 |
| C Mess Side | C-Mess | ground | 0.5 | yes | 1/1 |
| CH7 | CH-7 | ground | 0.5 | yes | 2/2 |
| CH4 | CH-4 | ground | 0.6 | yes | 2/2 |
| CH5 | CH-5 | ground | 0.4 | yes | 1/1 |

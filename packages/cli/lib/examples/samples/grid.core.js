import {Grid, Screen, Text} from '@teaui/core'

const grid = new Grid({width: 36, height: 12})
grid.setColumn(1, {align: 'right'})
grid.setColumn(2, {width: 'fill'})

grid.addRow([new Text('Fruit'), new Text('Qty'), new Text('Note')], 'header')
grid.addRow([new Text('Apples'), new Text('3'), new Text('fresh')])
grid.addRow([new Text('Bananas'), new Text('12'), new Text('ripe')])
grid.addRow([new Text('Cherries'), new Text('40')])
grid.addRow([new Text('Total'), new Text('55')], 'header')
grid.add(new Text('Cherries are out of stock.'))

await Screen.start(grid)

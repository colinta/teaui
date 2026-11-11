import React from 'react'
import {Grid, Text} from '@teaui/react'

function App() {
  return (
    <Grid>
      <Grid.Columns>
        <Grid.Column />
        <Grid.Column align="right" />
        <Grid.Column align="right" />
      </Grid.Columns>
      <Grid.Row type="header">
        <Text>Fruit</Text>
        <Text>Qty</Text>
        <Text>Price</Text>
      </Grid.Row>
      <Grid.Row>
        <Text>Apples</Text>
        <Text>3</Text>
        <Text>$1.20</Text>
      </Grid.Row>
      <Grid.Row>
        <Text>Bananas</Text>
        <Text>12</Text>
        <Text>$0.25</Text>
      </Grid.Row>
      <Grid.Row type="header">
        <Text>Total</Text>
        <Text>15</Text>
        <Text>$6.60</Text>
      </Grid.Row>
    </Grid>
  )
}

export default {width: 30, height: 9, title: 'Grid', App}
